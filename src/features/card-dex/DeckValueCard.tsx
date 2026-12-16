import { ChevronDown, ChevronUp, DollarSign, RefreshCw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  calculateDeckValuation,
  formatBrlEstimate,
  formatUsd,
} from '../../domain/deckPricing';
import { fetchDeckCardPrices } from '../../services/cardPriceService';
import { usePriceStore } from '../../stores/usePriceStore';
import type { FabDeck } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { DeckPriceEditorList } from './DeckPriceEditorList';

interface DeckValueCardProps {
  deck: FabDeck;
  ownedByKey: Record<string, number>;
}

/**
 * Displays total deck valuation and remaining missing cards cost in USD (with BRL estimate),
 * serverless TCGplayer refresh, and expandable per-card manual price editor.
 */
export function DeckValueCard({ deck, ownedByKey }: DeckValueCardProps) {
  const prices = usePriceStore((state) => state.prices);
  const usdToBrlRate = usePriceStore((state) => state.usdToBrlRate);
  const setManualPrice = usePriceStore((state) => state.setManualPrice);
  const setUsdToBrlRate = usePriceStore((state) => state.setUsdToBrlRate);

  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const autoFetchedSignatureRef = useRef<string | null>(null);

  const valuation = useMemo(
    () => calculateDeckValuation(deck, ownedByKey, prices),
    [deck, ownedByKey, prices],
  );

  const deckCardSignature = useMemo(
    () => `${deck.id}::${valuation.items.map((item) => item.key).join('|')}`,
    [deck.id, valuation.items],
  );

  useEffect(() => {
    if (valuation.totalUniqueCount === 0 || valuation.unpricedKeys.length === 0) return;
    if (autoFetchedSignatureRef.current === deckCardSignature) return;
    autoFetchedSignatureRef.current = deckCardSignature;

    let cancelled = false;
    setIsLoading(true);
    void fetchDeckCardPrices(deck)
      .then((result) => {
        if (cancelled) return;
        if (!result.ok || result.updatedCount > 0) {
          setFeedback(result.message);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [deck, deckCardSignature, valuation.totalUniqueCount, valuation.unpricedKeys.length]);

  const handleRefreshPrices = async () => {
    if (isLoading) return;
    triggerHaptic(15);
    setIsLoading(true);
    setFeedback(null);
    try {
      const result = await fetchDeckCardPrices(deck);
      setFeedback(result.message);
      if (!result.configured) {
        setIsExpanded(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      aria-label="Valor estimado do deck em dólares"
      className="flex flex-col gap-3 rounded-xl border border-cashmere/10 bg-slate p-4 shadow-tactile"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold/30 bg-elevated text-gold">
            <DollarSign className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold tracking-tight text-cashmere">
              Valor do Deck (TCGplayer)
            </h3>
            <p className="text-xs text-muted tabular-nums">
              {valuation.pricedUniqueCount}/{valuation.totalUniqueCount} cartas com preço salvo
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isLoading || valuation.totalUniqueCount === 0}
          onClick={() => void handleRefreshPrices()}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-gold/30 bg-elevated px-3 text-xs font-semibold text-gold transition-colors hover:border-gold/60 disabled:opacity-50 touch-manipulation"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isLoading ? 'Consultando...' : 'Atualizar Preços'}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-lg border border-cashmere/10 bg-obsidian/70 p-3">
          <p className="text-[11px] font-medium text-muted">Valor total do deck</p>
          <p className="mt-0.5 font-display text-lg font-bold text-cashmere tabular-nums">
            {isLoading && valuation.pricedUniqueCount === 0
              ? 'Consultando...'
              : formatUsd(valuation.totalDeckUsd)}
          </p>
          <p className="text-[11px] text-muted tabular-nums">
            {formatBrlEstimate(valuation.totalDeckUsd, usdToBrlRate)}
          </p>
        </div>

        <div className="rounded-lg border border-gold/25 bg-obsidian/70 p-3">
          <p className="text-[11px] font-medium text-muted">Quanto falta gastar</p>
          <p className="mt-0.5 font-display text-lg font-bold text-gold tabular-nums">
            {isLoading && valuation.pricedUniqueCount === 0
              ? 'Consultando...'
              : formatUsd(valuation.missingValueUsd)}
          </p>
          <p className="text-[11px] text-muted tabular-nums">
            {valuation.missingValueUsd === 0 && valuation.pricedUniqueCount > 0
              ? 'Nada pendente!'
              : formatBrlEstimate(valuation.missingValueUsd, usdToBrlRate)}
          </p>
        </div>
      </div>

      {feedback && (
        <p role="status" className="rounded-lg bg-obsidian/65 px-3 py-2 text-xs text-muted">
          {feedback}
        </p>
      )}

      {valuation.totalUniqueCount > 0 && (
        <button
          type="button"
          onClick={() => {
            triggerHaptic(15);
            setIsExpanded((prev) => !prev);
          }}
          className="flex min-h-11 w-full items-center justify-between rounded-lg border border-cashmere/10 bg-elevated px-3 text-xs font-semibold text-cashmere transition-colors hover:border-gold/35 touch-manipulation"
        >
          <span>Editar preços em US$ e abrir LigaFAB / TCGplayer</span>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-gold" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gold" aria-hidden="true" />
          )}
        </button>
      )}

      {isExpanded && valuation.items.length > 0 && (
        <DeckPriceEditorList
          items={valuation.items}
          usdToBrlRate={usdToBrlRate}
          onChangePrice={setManualPrice}
          onChangeRate={setUsdToBrlRate}
        />
      )}
    </section>
  );
}
