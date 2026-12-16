import { ChevronDown, Loader2 } from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { getCardCollectionKey } from '../../domain/collectionMath';
import { type CardSearchQuery, searchCards } from '../../services/goAgainApi';
import { useCollectionStore } from '../../stores/useCollectionStore';
import type { CardLegality, DeckSection, FabCard, FabDeck, PitchValue } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { CardListItem } from './CardListItem';
import { CardSearchFilters } from './CardSearchFilters';
import { CardSearchStatus } from './CardSearchStatus';

interface CardSearchPanelProps {
  activeDeck: FabDeck | null;
  onAddToDeck: (card: FabCard, section?: DeckSection) => void;
}

const PAGE_SIZE = 50;

/**
 * Full-catalog Flesh and Blood card search with pagination, type/talent filters, and collection tracking.
 */
export function CardSearchPanel({ activeDeck, onAddToDeck }: CardSearchPanelProps) {
  const [name, setName] = useState('');
  const [cardClass, setCardClass] = useState('');
  const [cardType, setCardType] = useState('');
  const [pitch, setPitch] = useState<PitchValue | ''>('');
  const [legalIn, setLegalIn] = useState<CardLegality | ''>('');

  const [cards, setCards] = useState<FabCard[]>([]);
  const [totalCards, setTotalCards] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusFlags, setStatusFlags] = useState({ fromCache: false, offlineFallback: false });

  const collectionItems = useCollectionStore((state) => state.items);
  const adjustOwnedQuantity = useCollectionStore((state) => state.adjustOwnedQuantity);

  const abortRef = useRef<AbortController | null>(null);

  const executeSearch = useCallback(async (query: CardSearchQuery, append: boolean) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }
    setErrorMessage(null);

    try {
      const result = await searchCards({ ...query, limit: PAGE_SIZE }, controller.signal);
      if (controller.signal.aborted) return;
      setCards((prev) => (append ? [...prev, ...result.cards] : result.cards));
      setTotalCards(result.total);
      setStatusFlags({
        fromCache: result.fromCache,
        offlineFallback: result.offlineFallback,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setErrorMessage('Não foi possível consultar as cartas no momento.');
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void executeSearch({ name, cardClass, cardType, pitch, legalIn, offset: 0 }, false);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [name, cardClass, cardType, pitch, legalIn, executeSearch]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void executeSearch({ name, cardClass, cardType, pitch, legalIn, offset: 0 }, false);
  };

  const handleLoadMore = () => {
    triggerHaptic(15);
    void executeSearch(
      { name, cardClass, cardType, pitch, legalIn, offset: cards.length },
      true,
    );
  };

  const hasMore = !statusFlags.offlineFallback && cards.length < totalCards;

  return (
    <div className="flex flex-col gap-4">
      <CardSearchFilters
        name={name}
        cardClass={cardClass}
        cardType={cardType}
        pitch={pitch}
        legalIn={legalIn}
        onNameChange={setName}
        onClassChange={setCardClass}
        onTypeChange={setCardType}
        onPitchChange={setPitch}
        onLegalInChange={setLegalIn}
        onSubmit={handleSubmit}
      />

      <CardSearchStatus
        isLoading={isLoading}
        errorMessage={errorMessage}
        cardsCount={cards.length}
        totalCards={totalCards}
        fromCache={statusFlags.fromCache}
        offlineFallback={statusFlags.offlineFallback}
      />

      {!isLoading && cards.length > 0 && (
        <div className="flex flex-col gap-3">
          {cards.map((card) => {
            const ownedQuantity = collectionItems[getCardCollectionKey(card)]?.ownedQuantity ?? 0;
            return (
              <CardListItem
                key={card.id}
                card={card}
                activeDeck={activeDeck}
                ownedQuantity={ownedQuantity}
                onAddToDeck={onAddToDeck}
                onAdjustOwned={adjustOwnedQuantity}
              />
            );
          })}

          {hasMore && (
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="mt-1 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-gold/30 bg-elevated px-4 text-sm font-semibold text-gold transition-colors hover:border-gold/55 active:scale-98 disabled:opacity-50 touch-manipulation"
            >
              {isLoadingMore ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {isLoadingMore
                  ? 'Carregando mais cartas...'
                  : `Carregar mais (${(totalCards - cards.length).toLocaleString('pt-BR')} restantes)`}
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
