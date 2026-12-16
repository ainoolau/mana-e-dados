import { ExternalLink } from 'lucide-react';
import { ResilientHeroArt } from '../../components/ResilientHeroArt';
import {
  countSectionCards,
  getDeckFormatLimits,
  inferCardDeckSection,
} from '../../domain/deckMath';
import type { DeckSection, FabCard, FabDeck } from '../../types/fab';
import { CardListItemActions } from './CardListItemActions';
import { formatLegalityLabel, getPitchMeta } from './pitchStyles';

interface CardListItemProps {
  card: FabCard;
  activeDeck: FabDeck | null;
  ownedQuantity: number;
  onAddToDeck: (card: FabCard, section?: DeckSection) => void;
  onAdjustOwned: (card: FabCard, delta: number) => void;
}

function getQuantityInDeck(deck: FabDeck | null, card: FabCard): number {
  if (!deck) return 0;
  if (deck.hero?.id === card.id) return 1;
  const sumSection = (entries: FabDeck['mainDeck']) =>
    entries.reduce((sum, entry) => (entry.card.id === card.id ? sum + entry.quantity : sum), 0);
  return sumSection(deck.equipment) + sumSection(deck.mainDeck) + sumSection(deck.sideboard ?? []);
}

/**
 * Displays a Flesh and Blood card with artwork, stats, rules, collection stepper, and deck actions.
 */
export function CardListItem({
  card,
  activeDeck,
  ownedQuantity,
  onAddToDeck,
  onAdjustOwned,
}: CardListItemProps) {
  const pitchMeta = getPitchMeta(card.pitch);
  const targetSection = inferCardDeckSection(card);
  const countInDeck = getQuantityInDeck(activeDeck, card);
  const equipmentFull =
    activeDeck !== null &&
    targetSection === 'equipment' &&
    countSectionCards(activeDeck.equipment) >= getDeckFormatLimits(activeDeck.format).maxEquipment;

  const ligaFabUrl = `https://www.ligafab.com.br/?view=cards/card&card=${encodeURIComponent(card.name)}`;
  const tcgUrl =
    card.tcgplayerUrl ??
    `https://www.tcgplayer.com/search/flesh-and-blood-tcg/product?q=${encodeURIComponent(card.name)}`;

  const buttonLabel =
    targetSection === 'hero'
      ? activeDeck?.hero?.id === card.id
        ? 'Herói Ativo'
        : 'Definir Herói'
      : countInDeck > 0
        ? `Adicionar (${countInDeck})`
        : 'Adicionar';

  const stats = [
    ...(typeof card.health === 'number' ? [{ label: 'Vida', value: card.health, gold: true }] : []),
    { label: 'Custo', value: card.cost ?? '-', gold: false },
    { label: 'Ataque', value: card.power ?? '-', gold: false },
    { label: 'Defesa', value: card.defense ?? '-', gold: false },
  ];

  return (
    <article className="relative flex overflow-hidden rounded-2xl border border-cashmere/10 bg-slate/90 shadow-tactile transition-colors hover:border-gold/30">
      <div className={`w-1.5 shrink-0 ${pitchMeta.barClass}`} aria-hidden="true" />
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-3.5">
        <div className="flex items-start gap-3">
          <ResilientHeroArt
            src={card.imageUrl}
            fallbacks={card.imageFallbacks}
            alt={card.name}
            loading="lazy"
            className="h-24 w-[4.3rem] shrink-0 rounded-xl border border-cashmere/15 bg-obsidian object-cover shadow-tactile"
          />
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
              {stats.map((stat) => (
                <span key={stat.label} className="rounded-lg bg-elevated px-2 py-1">
                  {stat.label}:{' '}
                  <strong className={stat.gold ? 'text-gold' : 'text-cashmere'}>{stat.value}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>

        {card.rulesText && (
          <p className="whitespace-pre-line text-sm leading-relaxed text-cashmere/90">
            {card.rulesText}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {card.legalities.map((legality) => (
            <span
              key={legality}
              className="rounded-md border border-cashmere/15 bg-obsidian/75 px-2 py-0.5 text-xs font-medium tracking-wide text-cashmere/85"
            >
              {formatLegalityLabel(legality)}
            </span>
          ))}
          <a
            href={ligaFabUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-gold/25 bg-obsidian/70 px-2.5 text-xs font-medium text-gold transition-colors hover:border-gold/55"
          >
            <span>Preço R$</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href={tcgUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-cashmere/15 bg-obsidian/70 px-2.5 text-xs font-medium text-muted transition-colors hover:text-cashmere"
          >
            <span>TCGplayer</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>

        <CardListItemActions
          card={card}
          hasActiveDeck={activeDeck !== null}
          isHeroCard={targetSection === 'hero'}
          equipmentFull={equipmentFull}
          ownedQuantity={ownedQuantity}
          buttonLabel={buttonLabel}
          onAddToDeck={onAddToDeck}
          onAdjustOwned={onAdjustOwned}
        />
      </div>
    </article>
  );
}
