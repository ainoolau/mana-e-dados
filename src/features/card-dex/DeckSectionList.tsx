import { ArrowLeftRight, Minus, Plus } from 'lucide-react';
import { getCardCollectionKey } from '../../domain/collectionMath';
import type { DeckCardEntry, FabCard } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { getPitchMeta } from './pitchStyles';

interface DeckSectionListProps {
  title: string;
  subtitle: string;
  entries: DeckCardEntry[];
  emptyMessage: string;
  maxCopiesPerCard?: number;
  disableIncrement?: boolean;
  ownedByKey?: Record<string, number>;
  moveLabel?: string;
  onAdjust: (cardId: string, delta: number) => void;
  onIncrementOwned?: (card: FabCard) => void;
  onMoveCard?: (cardId: string) => void;
}

/**
 * Renders a deck section (Equipment, Main Deck, or Sideboard) with quantity, ownership, and move controls.
 */
export function DeckSectionList({
  title,
  subtitle,
  entries,
  emptyMessage,
  maxCopiesPerCard,
  disableIncrement = false,
  ownedByKey,
  moveLabel,
  onAdjust,
  onIncrementOwned,
  onMoveCard,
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
            const ownedCount = ownedByKey ? (ownedByKey[getCardCollectionKey(card)] ?? 0) : 0;
            const hasAllCopies = ownedCount >= quantity;

            return (
              <li
                key={card.id}
                className="flex items-center justify-between gap-2 overflow-hidden rounded-lg border border-cashmere/10 bg-elevated pr-2"
              >
                <div className="flex min-w-0 flex-1 items-stretch gap-3">
                  <span className={`w-1 shrink-0 ${pitchMeta.barClass}`} aria-hidden="true" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1 py-2">
                    <p className="truncate text-sm font-medium text-cashmere">{card.name}</p>
                    <p
                      className={`text-xs tabular-nums ${
                        isOverCopyLimit ? 'text-pitch-red' : 'text-muted'
                      }`}
                    >
                      {pitchMeta.shortLabel !== '-' ? `Pitch ${card.pitch}` : 'Sem Pitch'}
                      {isOverCopyLimit ? ` · Máx. ${maxCopiesPerCard} cópias` : ''}
                    </p>

                    {(ownedByKey !== undefined || (moveLabel && onMoveCard)) && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {ownedByKey !== undefined && (
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic(15);
                              onIncrementOwned?.(card);
                            }}
                            disabled={!onIncrementOwned || hasAllCopies}
                            title={
                              hasAllCopies
                                ? 'Cópias completas na coleção'
                                : 'Marcar +1 cópia na minha coleção'
                            }
                            aria-label={`Tenho ${ownedCount} de ${quantity} cópias de ${card.name}. ${
                              hasAllCopies ? 'Completo' : 'Toque para marcar +1'
                            }`}
                            className={`inline-flex min-h-8 items-center rounded-md border px-2 text-[11px] font-semibold tabular-nums transition-colors touch-manipulation ${
                              hasAllCopies
                                ? 'border-heal-teal/35 bg-heal-teal/15 text-heal-teal'
                                : 'border-pitch-yellow/40 bg-pitch-yellow/15 text-pitch-yellow hover:bg-pitch-yellow/25'
                            }`}
                          >
                            Tenho {Math.min(ownedCount, quantity)}/{quantity}
                          </button>
                        )}

                        {moveLabel && onMoveCard && (
                          <button
                            type="button"
                            onClick={() => {
                              triggerHaptic(15);
                              onMoveCard(card.id);
                            }}
                            aria-label={`Mover 1 cópia de ${card.name} para ${moveLabel}`}
                            className="inline-flex min-h-8 items-center gap-1 rounded-md border border-cashmere/15 bg-obsidian/70 px-2 text-[11px] font-medium text-cashmere transition-colors hover:border-gold/45 hover:text-gold touch-manipulation"
                          >
                            <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                            <span>{moveLabel}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStep(card.id, -1)}
                    aria-label={`Remover uma cópia de ${card.name}`}
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-obsidian text-cashmere transition-colors duration-100 hover:bg-slate touch-manipulation"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <span className="min-w-6 text-center font-display text-sm font-bold text-cashmere tabular-nums">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleStep(card.id, 1)}
                    disabled={disableIncrement}
                    aria-label={`Adicionar uma cópia de ${card.name}`}
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-obsidian text-cashmere transition-colors duration-100 hover:bg-slate disabled:cursor-not-allowed disabled:opacity-40 touch-manipulation"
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
