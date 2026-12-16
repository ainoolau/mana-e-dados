import { BookOpen, Layers, Search } from 'lucide-react';
import { useState } from 'react';
import { useCollectionStore } from '../../stores/useCollectionStore';
import { useDeckStore } from '../../stores/useDeckStore';
import type { DeckSection, FabCard } from '../../types/fab';
import { CardSearchPanel } from './CardSearchPanel';
import { CollectionPanel } from './CollectionPanel';
import { DeckBuilderPanel } from './DeckBuilderPanel';

type CardDexMode = 'search' | 'decks' | 'collection';

/**
 * Coordinates card lookup (GoAgain API), local Flesh and Blood deck building, and personal collection tracking.
 */
export function FabCardDex() {
  const [mode, setMode] = useState<CardDexMode>('search');
  const decks = useDeckStore((state) => state.decks);
  const activeDeckId = useDeckStore((state) => state.activeDeckId);
  const addCardToDeck = useDeckStore((state) => state.addCardToDeck);
  const collectionCount = useCollectionStore((state) => Object.keys(state.items).length);

  const activeDeck = decks.find((deck) => deck.id === activeDeckId) ?? decks[0] ?? null;

  const handleAddToDeck = (card: FabCard, section?: DeckSection) => {
    if (!activeDeck) return;
    addCardToDeck(activeDeck.id, card, section);
  };

  const tabClass = (active: boolean) =>
    `flex min-h-12 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-colors duration-100 touch-manipulation sm:text-sm ${
      active ? 'bg-elevated text-gold shadow-tactile' : 'text-muted hover:text-cashmere'
    }`;

  return (
    <section
      aria-label="Cartas, Decks e Coleção de Flesh and Blood"
      className="mx-auto flex w-full max-w-2xl flex-col gap-4 pb-4"
    >
      <div
        role="tablist"
        aria-label="Alternar entre buscar cartas, meus decks e coleção"
        className="grid grid-cols-3 gap-1.5 rounded-xl border border-cashmere/10 bg-slate p-1 shadow-tactile"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'search'}
          onClick={() => setMode('search')}
          className={tabClass(mode === 'search')}
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Buscar</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'decks'}
          onClick={() => setMode('decks')}
          className={tabClass(mode === 'decks')}
        >
          <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Meus Decks ({decks.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'collection'}
          onClick={() => setMode('collection')}
          className={tabClass(mode === 'collection')}
        >
          <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">Coleção ({collectionCount})</span>
        </button>
      </div>

      {mode === 'search' && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-cashmere/10 bg-slate/70 px-3 py-2 text-xs">
          <span className="truncate text-muted">
            {activeDeck ? (
              <>
                Deck ativo: <strong className="text-cashmere">{activeDeck.name}</strong> (
                {activeDeck.format === 'cc' ? 'CC' : 'Blitz'})
              </>
            ) : (
              'Crie um deck em Meus Decks para adicionar cartas.'
            )}
          </span>
          <button
            type="button"
            onClick={() => setMode('decks')}
            className="shrink-0 font-semibold text-gold hover:underline touch-manipulation"
          >
            {activeDeck ? 'Abrir deck' : 'Criar deck'}
          </button>
        </div>
      )}

      {mode === 'search' && (
        <CardSearchPanel activeDeck={activeDeck} onAddToDeck={handleAddToDeck} />
      )}
      {mode === 'decks' && <DeckBuilderPanel onGoToSearch={() => setMode('search')} />}
      {mode === 'collection' && <CollectionPanel onGoToSearch={() => setMode('search')} />}
    </section>
  );
}
