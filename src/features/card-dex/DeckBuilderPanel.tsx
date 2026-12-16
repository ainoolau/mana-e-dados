import { Shield, UserMinus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getCardCollectionKey } from '../../domain/collectionMath';
import { countSectionCards, getDeckFormatLimits } from '../../domain/deckMath';
import { buildOwnedCountMap, useCollectionStore } from '../../stores/useCollectionStore';
import { useDeckStore } from '../../stores/useDeckStore';
import { DeckGuidePanel } from './DeckGuidePanel';
import { DeckMissingPanel } from './DeckMissingPanel';
import { DeckSectionList } from './DeckSectionList';
import { DeckToolbar } from './DeckToolbar';
import { DeckValueCard } from './DeckValueCard';
import { ImportDeckModal } from './ImportDeckModal';
import { PitchCurveBar } from './PitchCurveBar';

interface DeckBuilderPanelProps {
  onGoToSearch: () => void;
}

/**
 * Local Flesh and Blood deck builder with Hero, Equipment, Main Deck, Sideboard, Fabrary import, and guide notes.
 */
export function DeckBuilderPanel({ onGoToSearch }: DeckBuilderPanelProps) {
  const [isImportOpen, setIsImportOpen] = useState(false);

  const decks = useDeckStore((state) => state.decks);
  const activeDeckId = useDeckStore((state) => state.activeDeckId);
  const createDeck = useDeckStore((state) => state.createDeck);
  const importFullDeck = useDeckStore((state) => state.importFullDeck);
  const selectDeck = useDeckStore((state) => state.selectDeck);
  const updateDeckMeta = useDeckStore((state) => state.updateDeckMeta);
  const updateDeckGuide = useDeckStore((state) => state.updateDeckGuide);
  const duplicateDeck = useDeckStore((state) => state.duplicateDeck);
  const deleteDeck = useDeckStore((state) => state.deleteDeck);
  const setDeckHero = useDeckStore((state) => state.setDeckHero);
  const adjustCardQuantity = useDeckStore((state) => state.adjustCardQuantity);
  const moveCardSection = useDeckStore((state) => state.moveCardSection);

  const collectionItems = useCollectionStore((state) => state.items);
  const adjustOwnedQuantity = useCollectionStore((state) => state.adjustOwnedQuantity);
  const ownedByKey = useMemo(() => buildOwnedCountMap(collectionItems), [collectionItems]);

  const activeDeck = decks.find((deck) => deck.id === activeDeckId) ?? decks[0] ?? null;
  const limits = activeDeck ? getDeckFormatLimits(activeDeck.format) : null;
  const sideboard = activeDeck?.sideboard ?? [];
  const equipmentCount = activeDeck ? countSectionCards(activeDeck.equipment) : 0;
  const mainDeckCount = activeDeck ? countSectionCards(activeDeck.mainDeck) : 0;
  const sideboardCount = countSectionCards(sideboard);
  const heroOwned = activeDeck?.hero
    ? (ownedByKey[getCardCollectionKey(activeDeck.hero)] ?? 0) >= 1
    : false;

  return (
    <div className="flex flex-col gap-4">
      <DeckToolbar
        decks={decks}
        activeDeck={activeDeck}
        onSelectDeck={selectDeck}
        onCreateDeck={createDeck}
        onUpdateDeck={updateDeckMeta}
        onDuplicateDeck={duplicateDeck}
        onDeleteDeck={deleteDeck}
        onOpenImport={() => setIsImportOpen(true)}
      />

      {!activeDeck || !limits ? (
        <div className="rounded-xl border border-cashmere/10 bg-slate p-6 text-center shadow-tactile">
          <p className="font-display text-base font-semibold text-cashmere">Nenhum deck criado ainda</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Crie um deck Classic Constructed (60+) ou Blitz (40+), ou importe direto do Fabrary para
            montar Herói, Equipamentos, Main Deck, Sideboard e guia de matchups.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={() => createDeck('Meu Primeiro Deck', 'cc')} className="inline-flex min-h-12 items-center justify-center rounded-lg bg-thyme px-5 text-sm font-semibold text-cashmere transition-colors duration-100 hover:bg-thyme-hover touch-manipulation">
              Criar primeiro deck
            </button>
            <button type="button" onClick={() => setIsImportOpen(true)} className="inline-flex min-h-12 items-center justify-center rounded-lg border border-gold/35 bg-elevated px-5 text-sm font-semibold text-gold transition-colors duration-100 hover:border-gold touch-manipulation">
              Importar do Fabrary
            </button>
          </div>
        </div>
      ) : (
        <>
          <PitchCurveBar deck={activeDeck} />
          <DeckValueCard deck={activeDeck} ownedByKey={ownedByKey} />
          <DeckGuidePanel key={activeDeck.id} deck={activeDeck} onUpdateGuide={updateDeckGuide} />
          <DeckMissingPanel deck={activeDeck} ownedByKey={ownedByKey} onMarkOwned={(card, qty) => adjustOwnedQuantity(card, qty)} />

          <section className="flex flex-col gap-2 rounded-xl border border-cashmere/10 bg-slate p-4 shadow-tactile">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-sm font-semibold tracking-tight text-cashmere">Herói</h3>
              <span className="text-xs font-medium text-muted tabular-nums">{activeDeck.hero ? '1 / 1' : '0 / 1'}</span>
            </div>

            {activeDeck.hero ? (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-gold/35 bg-elevated px-3 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  <Shield className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-cashmere">{activeDeck.hero.name}</p>
                    <p className="truncate text-xs text-muted">{[...activeDeck.hero.classes, ...activeDeck.hero.types].join(' · ')}</p>
                    <button
                      type="button"
                      onClick={() =>
                        activeDeck.hero &&
                        adjustOwnedQuantity(activeDeck.hero, heroOwned ? -1 : 1)
                      }
                      aria-label={
                        heroOwned
                          ? `Desmarcar ${activeDeck.hero.name} da coleção`
                          : `Marcar ${activeDeck.hero.name} na coleção`
                      }
                      className={`mt-1 inline-flex min-h-7 items-center rounded-md border px-2 text-[11px] font-semibold tabular-nums touch-manipulation ${heroOwned ? 'border-heal-teal/35 bg-heal-teal/15 text-heal-teal hover:bg-heal-teal/25' : 'border-cashmere/20 bg-obsidian/70 text-muted hover:border-heal-teal/45 hover:text-cashmere'}`}
                    >
                      {heroOwned ? '✓ Tenho na coleção (1/1)' : '+ Marcar na coleção (0/1)'}
                    </button>
                  </div>
                </div>
                <button type="button" onClick={() => setDeckHero(activeDeck.id, null)} aria-label="Remover herói do deck" className="flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-lg bg-obsidian text-muted transition-colors duration-100 hover:text-pitch-red touch-manipulation">
                  <UserMinus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-obsidian/60 px-3 py-3">
                <p className="text-xs text-muted">Nenhum herói selecionado.</p>
                <button type="button" onClick={onGoToSearch} className="min-h-12 rounded-lg bg-elevated px-3 text-xs font-semibold text-gold transition-colors duration-100 hover:bg-obsidian touch-manipulation">
                  Buscar Herói
                </button>
              </div>
            )}
          </section>

          <DeckSectionList
            title="Armas e Equipamentos"
            subtitle={`${equipmentCount} / ${limits.maxEquipment}`}
            entries={activeDeck.equipment}
            emptyMessage="Adicione armas e equipamentos pela aba Buscar (máx. 11)."
            disableIncrement={equipmentCount >= limits.maxEquipment}
            ownedByKey={ownedByKey}
            onAdjust={(cardId, delta) => adjustCardQuantity(activeDeck.id, 'equipment', cardId, delta)}
            onAdjustOwned={(card, delta) => adjustOwnedQuantity(card, delta)}
          />

          <DeckSectionList
            title="Main Deck"
            subtitle={`${mainDeckCount} / ${limits.minMainDeck}+`}
            entries={activeDeck.mainDeck}
            emptyMessage="Adicione cartas de ação, ataque, defesa ou instante pela busca."
            maxCopiesPerCard={limits.maxCopiesPerCard}
            ownedByKey={ownedByKey}
            moveLabel="Side"
            onAdjust={(cardId, delta) => adjustCardQuantity(activeDeck.id, 'mainDeck', cardId, delta)}
            onAdjustOwned={(card, delta) => adjustOwnedQuantity(card, delta)}
            onMoveCard={(cardId) => moveCardSection(activeDeck.id, 'mainDeck', 'sideboard', cardId)}
          />

          <DeckSectionList
            title="Sideboard / Inventário"
            subtitle={`${sideboardCount} cartas`}
            entries={sideboard}
            emptyMessage="Use o botão '+ Side' na busca ou 'Side' no Main Deck para guardar opções de sideboard."
            ownedByKey={ownedByKey}
            moveLabel="Main"
            onAdjust={(cardId, delta) => adjustCardQuantity(activeDeck.id, 'sideboard', cardId, delta)}
            onAdjustOwned={(card, delta) => adjustOwnedQuantity(card, delta)}
            onMoveCard={(cardId) => moveCardSection(activeDeck.id, 'sideboard', 'mainDeck', cardId)}
          />
        </>
      )}

      <ImportDeckModal isOpen={isImportOpen} onClose={() => setIsImportOpen(false)} onImported={(draft) => importFullDeck(draft)} />
    </div>
  );
}
