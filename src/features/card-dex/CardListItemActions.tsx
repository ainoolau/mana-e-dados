import { Minus, Plus } from 'lucide-react';
import type { DeckSection, FabCard } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';

interface CardListItemActionsProps {
  card: FabCard;
  hasActiveDeck: boolean;
  isHeroCard: boolean;
  equipmentFull: boolean;
  ownedQuantity: number;
  buttonLabel: string;
  onAddToDeck: (card: FabCard, section?: DeckSection) => void;
  onAdjustOwned: (card: FabCard, delta: number) => void;
}

/**
 * Renders the touch-first collection stepper and Add/Sideboard deck buttons for a card item.
 */
export function CardListItemActions({
  card,
  hasActiveDeck,
  isHeroCard,
  equipmentFull,
  ownedQuantity,
  buttonLabel,
  onAddToDeck,
  onAdjustOwned,
}: CardListItemActionsProps) {
  const handleOwnedStep = (delta: number) => {
    triggerHaptic(15);
    onAdjustOwned(card, delta);
  };

  const handleAdd = (section?: DeckSection) => {
    triggerHaptic(15);
    onAddToDeck(card, section);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cashmere/10 pt-2">
      <div className="inline-flex items-center gap-1 rounded-xl border border-cashmere/10 bg-obsidian/65 p-0.5">
        <button
          type="button"
          onClick={() => handleOwnedStep(-1)}
          disabled={ownedQuantity <= 0}
          aria-label={`Diminuir quantidade possuída de ${card.name}`}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-cashmere transition-colors hover:bg-elevated disabled:opacity-35 touch-manipulation"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span className="px-1.5 text-xs font-medium text-muted tabular-nums">
          Tenho: <strong className="text-gold">{ownedQuantity}</strong>
        </span>
        <button
          type="button"
          onClick={() => handleOwnedStep(1)}
          aria-label={`Aumentar quantidade possuída de ${card.name}`}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-cashmere transition-colors hover:bg-elevated touch-manipulation"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {hasActiveDeck && (
        <div className="flex flex-wrap items-center gap-1.5">
          {!isHeroCard && (
            <button
              type="button"
              onClick={() => handleAdd('sideboard')}
              aria-label={`Adicionar ${card.name} ao Sideboard`}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-cashmere/15 bg-elevated px-3 text-xs font-semibold text-cashmere transition-colors hover:border-gold/40 hover:text-gold active:scale-95 touch-manipulation"
            >
              + Side
            </button>
          )}
          <button
            type="button"
            onClick={() => handleAdd()}
            disabled={equipmentFull}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-gold/30 bg-thyme px-3.5 text-xs font-semibold text-cashmere transition-colors duration-100 hover:bg-thyme-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 touch-manipulation"
          >
            <Plus className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>{equipmentFull ? 'Equip. Cheio (11)' : buttonLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
}
