import { Plus } from 'lucide-react';
import {
  countSectionCards,
  getDeckFormatLimits,
  inferCardDeckSection,
} from '../../domain/deckMath';
import type { FabCard, FabDeck } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { formatLegalityLabel, getPitchMeta } from './pitchStyles';

interface CardListItemProps {
  card: FabCard;
  activeDeck: FabDeck | null;
  onAddToDeck: (card: FabCard) => void;
}

function getQuantityInDeck(deck: FabDeck | null, card: FabCard): number {
  if (!deck) return 0;
  if (deck.hero?.id === card.id) return 1;
  const equipMatch = deck.equipment.find((entry) => entry.card.id === card.id);
  if (equipMatch) return equipMatch.quantity;
  const mainMatch = deck.mainDeck.find((entry) => entry.card.id === card.id);
  return mainMatch ? mainMatch.quantity : 0;
}

/**
 * Displays a Flesh and Blood card with official artwork thumbnail, pitch bar, stats, rules, and deck action.
 */
export function CardListItem({ card, activeDeck, onAddToDeck }: CardListItemProps) {
  const pitchMeta = getPitchMeta(card.pitch);
  const targetSection = inferCardDeckSection(card);
  const countInDeck = getQuantityInDeck(activeDeck, card);
  const equipmentFull =
    activeDeck !== null &&
    targetSection === 'equipment' &&
    countSectionCards(activeDeck.equipment) >=
      getDeckFormatLimits(activeDeck.format).maxEquipment;

  const handleAdd = () => {
    triggerHaptic(15);
    onAddToDeck(card);
  };

  const buttonLabel =
    targetSection === 'hero'
      ? activeDeck?.hero?.id === card.id
        ? 'Herói Ativo'
        : 'Definir Herói'
      : countInDeck > 0
        ? `Adicionar (${countInDeck})`
        : 'Adicionar';

  return (
    <article className="relative flex overflow-hidden rounded-2xl border border-cashmere/10 bg-slate/90 shadow-tactile transition-colors hover:border-gold/30">
      <div className={`w-1.5 shrink-0 ${pitchMeta.barClass}`} aria-hidden="true" />

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-3.5">
        <div className="flex items-start gap-3">
          {card.imageUrl && (
            <img
              src={card.imageUrl}
              alt={card.name}
              loading="lazy"
              className="h-24 w-[4.3rem] shrink-0 rounded-xl border border-cashmere/15 bg-obsidian object-cover shadow-tactile"
            />
          )}

          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-semibold leading-snug tracking-tight text-cashmere">
                  {card.name}
                </h3>
                <p className="mt-0.5 truncate text-xs text-muted">
                  {[...card.types].join(' · ') || 'Carta de Flesh and Blood'}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-lg border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${pitchMeta.badgeClass}`}
              >
                {card.pitch !== null ? `Pitch ${card.pitch}` : 'Sem Pitch'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted tabular-nums">
              {typeof card.health === 'number' && (
                <span className="rounded-lg bg-elevated px-2 py-1">
                  Vida: <strong className="text-gold">{card.health}</strong>
                </span>
              )}
              <span className="rounded-lg bg-elevated px-2 py-1">
                Custo: <strong className="text-cashmere">{card.cost ?? '-'}</strong>
              </span>
              <span className="rounded-lg bg-elevated px-2 py-1">
                Ataque: <strong className="text-cashmere">{card.power ?? '-'}</strong>
              </span>
              <span className="rounded-lg bg-elevated px-2 py-1">
                Defesa: <strong className="text-cashmere">{card.defense ?? '-'}</strong>
              </span>
            </div>
          </div>
        </div>

        {card.rulesText && (
          <p className="whitespace-pre-line text-sm leading-relaxed text-cashmere/90">
            {card.rulesText}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1">
            {card.legalities.length > 0 ? (
              card.legalities.map((legality) => (
                <span
                  key={legality}
                  className="rounded-md border border-cashmere/15 bg-obsidian/75 px-2 py-0.5 text-xs font-medium tracking-wide text-cashmere/85"
                >
                  {formatLegalityLabel(legality)}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted">Legalidade não informada</span>
            )}
          </div>

          {activeDeck && (
            <button
              type="button"
              onClick={handleAdd}
              disabled={equipmentFull}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-gold/30 bg-thyme px-4 text-xs font-semibold text-cashmere transition-colors duration-100 hover:bg-thyme-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 touch-manipulation"
            >
              <Plus className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>{equipmentFull ? 'Equip. Cheio (11)' : buttonLabel}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
