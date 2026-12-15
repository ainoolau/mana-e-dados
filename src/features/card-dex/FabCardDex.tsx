import { Layers, Search } from 'lucide-react';
import { useState } from 'react';
import { useDeckStore } from '../../stores/useDeckStore';
import type { FabCard } from '../../types/fab';
import { CardSearchPanel } from './CardSearchPanel';
import { DeckBuilderPanel } from './DeckBuilderPanel';

type CardDexMode = 'search' | 'decks';

/**
 * Coordinates offline-cached card lookup (GoAgain API) and local Flesh and Blood deck building.
 */
export function FabCardDex() {
  const [mode, setMode] = useState<CardDexMode>('search');
  const decks = useDeckStore((state) => state.decks);
  const activeDeckId = useDeckStore((state) => state.activeDeckId);
  const addCardToDeck = useDeckStore((state) => state.addCardToDeck);

  const activeDeck = decks.find((deck) => deck.id === activeDeckId) ?? decks[0] ?? null;

  const handleAddToDeck = (card: FabCard) => {
    if (!activeDeck) return;
    addCardToDeck(activeDeck.id, card);
  };

  return (
    <section
      aria-label="Cartas e Decks de Flesh and Blood"
      className="mx-auto flex w-full max-w-2xl flex-col gap-4 pb-4"
    >
      <div
        role="tablist"
        aria-label="Alternar entre busca de cartas e meus decks"
        className="grid grid-cols-2 gap-2 rounded-xl border border-cashmere/10 bg-slate p-1 shadow-tactile"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'search'}
          onClick={() => setMode('search')}
          className={`flex min-h-12 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors duration-100 touch-manipulation ${
            mode === 'search'
              ? 'bg-elevated text-gold shadow-tactile'
              : 'text-muted hover:text-cashmere'
          }`}
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>Buscar Cartas</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'decks'}
          onClick={() => setMode('decks')}
          className={`flex min-h-12 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors duration-100 touch-manipulation ${
            mode === 'decks'
              ? 'bg-elevated text-gold shadow-tactile'
              : 'text-muted hover:text-cashmere'
          }`}
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
          <span>Meus Decks ({decks.length})</span>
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

      {mode === 'search' ? (
        <CardSearchPanel activeDeck={activeDeck} onAddToDeck={handleAddToDeck} />
      ) : (
        <DeckBuilderPanel onGoToSearch={() => setMode('search')} />
      )}
    </section>
  );
}
