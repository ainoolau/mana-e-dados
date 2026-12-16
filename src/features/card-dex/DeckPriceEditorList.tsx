import { ExternalLink } from 'lucide-react';
import {
  buildCardMarketLinks,
  type DeckPricedItem,
  formatUsd,
} from '../../domain/deckPricing';
import { getPitchMeta } from './pitchStyles';

interface DeckPriceEditorListProps {
  items: DeckPricedItem[];
  usdToBrlRate: number;
  onChangePrice: (cardKey: string, usd: number) => void;
  onChangeRate: (rate: number) => void;
}

function parsePriceInput(raw: string): number {
  const normalized = raw.replace(',', '.').trim();
  if (!normalized) return 0;
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

/**
 * Expandable per-card USD price editor with LigaFAB (BRL) and TCGplayer quick lookup links.
 */
export function DeckPriceEditorList({
  items,
  usdToBrlRate,
  onChangePrice,
  onChangeRate,
}: DeckPriceEditorListProps) {
  return (
    <div className="flex flex-col gap-2.5 border-t border-cashmere/10 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-obsidian/65 px-3 py-2">
        <label htmlFor="usd-brl-rate-input" className="text-xs font-medium text-muted">
          Cotação de referência (1 US$ em R$)
        </label>
        <input
          id="usd-brl-rate-input"
          type="number"
          inputMode="decimal"
          min={1}
          max={50}
          step="0.05"
          defaultValue={usdToBrlRate.toFixed(2)}
          onBlur={(event) => {
            const parsed = parsePriceInput(event.target.value);
            if (parsed >= 1) onChangeRate(parsed);
          }}
          className="min-h-10 w-24 rounded-lg border border-cashmere/15 bg-slate px-2.5 text-right text-xs font-semibold text-cashmere tabular-nums"
        />
      </div>

      <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
        {items.map((item) => {
          const pitchMeta = getPitchMeta(item.card.pitch);
          const links = buildCardMarketLinks(item.card);

          return (
            <li
              key={item.key}
              className="flex min-h-14 flex-wrap items-center justify-between gap-2 overflow-hidden rounded-lg border border-cashmere/10 bg-elevated pr-2.5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span
                  className={`h-14 w-1 shrink-0 ${pitchMeta.barClass}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 py-1.5">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-xs font-semibold text-cashmere">
                      {item.card.name}
                    </p>
                    {item.source && (
                      <span className="shrink-0 rounded bg-obsidian/80 px-1.5 py-0.5 text-[10px] font-medium text-muted">
                        {item.source === 'manual' ? 'Manual' : 'API'}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-muted tabular-nums">
                    {item.required}x no deck
                    {item.missing > 0 ? (
                      <span className="text-pitch-yellow"> · faltam {item.missing}x</span>
                    ) : (
                      <span className="text-heal-teal"> · completo</span>
                    )}
                    {item.unitUsd !== null && ` · sub ${formatUsd(item.totalUsd)}`}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 py-1.5 pl-2">
                <label className="sr-only" htmlFor={`price-${item.key}`}>
                  Preço unitário em dólares de {item.card.name}
                </label>
                <div className="flex items-center rounded-lg border border-cashmere/15 bg-obsidian/80 px-2">
                  <span className="text-[11px] font-semibold text-muted">US$</span>
                  <input
                    id={`price-${item.key}`}
                    key={`${item.key}-${item.unitUsd ?? 'empty'}`}
                    type="text"
                    inputMode="decimal"
                    defaultValue={item.unitUsd !== null ? item.unitUsd.toFixed(2) : ''}
                    placeholder="0.00"
                    onBlur={(event) => {
                      const nextUsd = parsePriceInput(event.target.value);
                      if (nextUsd !== (item.unitUsd ?? 0)) {
                        onChangePrice(item.key, nextUsd);
                      }
                    }}
                    className="min-h-10 w-16 bg-transparent pl-1 text-right text-xs font-semibold text-cashmere tabular-nums placeholder:text-muted/60 focus:outline-none"
                  />
                </div>

                <a
                  href={links.ligaFabUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ver ${item.card.name} na LigaFAB em reais`}
                  className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-gold/30 bg-obsidian/80 px-2 text-[11px] font-semibold text-gold hover:border-gold"
                >
                  <span>R$</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>

                <a
                  href={links.tcgplayerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ver ${item.card.name} na TCGplayer`}
                  className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-cashmere/15 bg-obsidian/80 px-2 text-[11px] font-semibold text-muted hover:text-cashmere"
                >
                  <span>TCG</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
