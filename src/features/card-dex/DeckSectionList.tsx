import { Minus, Plus } from 'lucide-react';
import type { DeckCardEntry } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { getPitchMeta } from './pitchStyles';

interface DeckSectionListProps {
  title: string;
  subtitle: string;
  entries: DeckCardEntry[];
  emptyMessage: string;
  maxCopiesPerCard?: number;
  disableIncrement?: boolean;
  onAdjust: (cardId: string, delta: number) => void;
}

/**
 * Renders a deck section list (Equipment or Main Deck) with tactile -1/+1 quantity controls.
 */
export function DeckSectionList({
  title,
  subtitle,
  entries,
  emptyMessage,
  maxCopiesPerCard,
  disableIncrement = false,
  onAdjust,
}: DeckSectionListProps) {
  const handleStep = (cardId: string, delta: number) => {
    triggerHaptic(15);
    onAdjust(cardId, delta);
  };

  return (
    <section className="flex flex-col gap-2 rounded-xl border border-cashmere/10 bg-slate p-4 shadow-tactile">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-display text-sm font-semibold tracking-tight text-cashmere">
          {title}
        </h3>
        <span className="text-xs font-medium text-muted tabular-nums">{subtitle}</span>
      </div>

      {entries.length === 0 ? (
        <p className="rounded-lg bg-obsidian/60 px-3 py-3 text-xs text-muted">{emptyMessage}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {entries.map(({ card, quantity }) => {
            const pitchMeta = getPitchMeta(card.pitch);
            const isOverCopyLimit =
              maxCopiesPerCard !== undefined && quantity > maxCopiesPerCard;

            return (
              <li
                key={card.id}
                className="flex items-center justify-between gap-2 overflow-hidden rounded-lg border border-cashmere/10 bg-elevated pr-2"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    className={`h-12 w-1 shrink-0 ${pitchMeta.barClass}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 py-2">
                    <p className="truncate text-sm font-medium text-cashmere">{card.name}</p>
                    <p
                      className={`text-xs tabular-nums ${
                        isOverCopyLimit ? 'text-pitch-red' : 'text-muted'
                      }`}
                    >
                      {pitchMeta.shortLabel !== '-' ? `Pitch ${card.pitch}` : 'Sem Pitch'}
                      {isOverCopyLimit ? ` · Máx. ${maxCopiesPerCard} cópias` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStep(card.id, -1)}
                    aria-label={`Remover uma cópia de ${card.name}`}
                    className="flex min-h-12 min-w-12 items-center justify-center rounded-lg bg-obsidian text-cashmere transition-colors duration-100 hover:bg-slate touch-manipulation"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <span className="min-w-7 text-center font-display text-sm font-bold text-cashmere tabular-nums">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleStep(card.id, 1)}
                    disabled={disableIncrement}
                    aria-label={`Adicionar uma cópia de ${card.name}`}
                    className="flex min-h-12 min-w-12 items-center justify-center rounded-lg bg-obsidian text-cashmere transition-colors duration-100 hover:bg-slate disabled:cursor-not-allowed disabled:opacity-40 touch-manipulation"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
