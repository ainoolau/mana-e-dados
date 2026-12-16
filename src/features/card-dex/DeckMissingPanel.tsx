import { CheckCircle2, ClipboardCheck, Copy, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  calculateDeckCompletion,
  formatMissingShoppingList,
} from '../../domain/collectionMath';
import type { FabCard, FabDeck } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { getPitchMeta } from './pitchStyles';

interface DeckMissingPanelProps {
  deck: FabDeck;
  ownedByKey: Record<string, number>;
  onMarkOwned: (card: FabCard, addQuantity: number) => void;
}

/**
 * Displays deck ownership progress, missing cards by pitch, quick "Tenho" toggles, and clipboard export.
 */
export function DeckMissingPanel({
  deck,
  ownedByKey,
  onMarkOwned,
}: DeckMissingPanelProps) {
  const [copied, setCopied] = useState(false);
  const completion = calculateDeckCompletion(deck, ownedByKey);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopyShoppingList = async () => {
    const text = formatMissingShoppingList(deck.name, completion.missingItems);
    triggerHaptic(15);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="Completude e cartas faltantes do deck"
      className="flex flex-col gap-3 rounded-xl border border-cashmere/10 bg-slate p-4 shadow-tactile"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-semibold tracking-tight text-cashmere">
            O que falta no deck
          </h3>
          <p className="text-xs text-muted tabular-nums">
            {completion.totalOwned}/{completion.totalRequired} cartas ·{' '}
            <strong className="text-gold">{completion.completionPercent}%</strong>
          </p>
        </div>

        {completion.missingItems.length > 0 && (
          <button
            type="button"
            onClick={() => void handleCopyShoppingList()}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-gold/30 bg-elevated px-3 text-xs font-semibold text-gold transition-colors hover:border-gold/60 touch-manipulation"
          >
            {copied ? (
              <>
                <ClipboardCheck className="h-4 w-4 text-heal-teal" aria-hidden="true" />
                <span className="text-heal-teal">Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copiar lista de compras</span>
              </>
            )}
          </button>
        )}
      </div>

      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-obsidian"
        role="progressbar"
        aria-valuenow={completion.completionPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progresso de cartas possuídas no deck"
      >
        <div
          className="h-full rounded-full bg-heal-teal transition-all duration-300"
          style={{ width: `${completion.completionPercent}%` }}
        />
      </div>

      {completion.totalRequired === 0 ? (
        <p className="rounded-lg bg-obsidian/60 px-3 py-3 text-xs text-muted">
          Adicione cartas ao deck para acompanhar o que falta na sua coleção.
        </p>
      ) : completion.missingItems.length === 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-heal-teal/35 bg-heal-teal/15 px-3 py-2.5 text-xs font-medium text-heal-teal">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Você já possui todas as cartas deste deck!</span>
        </div>
      ) : (
        <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {completion.missingItems.map((item) => {
            const pitchMeta = getPitchMeta(item.card.pitch);
            return (
              <li
                key={item.key}
                className="flex min-h-12 items-center justify-between gap-2 overflow-hidden rounded-lg border border-cashmere/10 bg-elevated pr-2"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span
                    className={`h-11 w-1 shrink-0 ${pitchMeta.barClass}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 py-1.5">
                    <p className="truncate text-xs font-semibold text-cashmere">
                      {item.card.name}
                    </p>
                    <p className="text-[11px] text-muted tabular-nums">
                      <span className="font-semibold text-pitch-yellow">
                        Faltam {item.missing}x
                      </span>{' '}
                      · {pitchMeta.label} ({item.owned}/{item.required})
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(15);
                    onMarkOwned(item.card, item.missing);
                  }}
                  aria-label={`Marcar ${item.missing} cópia(s) de ${item.card.name} como possuída`}
                  className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg border border-cashmere/20 bg-obsidian/75 px-3 text-xs font-semibold text-cashmere transition-colors hover:border-heal-teal/50 hover:bg-heal-teal/15 hover:text-heal-teal touch-manipulation"
                >
                  <Plus className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>Já tenho</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
