import { Database, Loader2, WifiOff } from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { type CardSearchQuery, searchCards } from '../../services/goAgainApi';
import type { CardLegality, FabCard, FabDeck, PitchValue } from '../../types/fab';
import { CardListItem } from './CardListItem';
import { CardSearchFilters } from './CardSearchFilters';

interface CardSearchPanelProps {
  activeDeck: FabDeck | null;
  onAddToDeck: (card: FabCard) => void;
}

/**
 * Card search interface backed by GoAgain API with debounced filters and IndexedDB fallback.
 */
export function CardSearchPanel({ activeDeck, onAddToDeck }: CardSearchPanelProps) {
  const [name, setName] = useState('');
  const [cardClass, setCardClass] = useState('');
  const [pitch, setPitch] = useState<PitchValue | ''>('');
  const [legalIn, setLegalIn] = useState<CardLegality | ''>('');

  const [cards, setCards] = useState<FabCard[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusFlags, setStatusFlags] = useState({ fromCache: false, offlineFallback: false });

  const abortRef = useRef<AbortController | null>(null);

  const executeSearch = useCallback(async (query: CardSearchQuery) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await searchCards(query, controller.signal);
      if (controller.signal.aborted) return;
      setCards(result.cards);
      setStatusFlags({
        fromCache: result.fromCache,
        offlineFallback: result.offlineFallback,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      setErrorMessage('Não foi possível consultar as cartas no momento.');
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void executeSearch({ name, cardClass, pitch, legalIn });
    }, 350);

    return () => {
      window.clearTimeout(timer);
    };
  }, [name, cardClass, pitch, legalIn, executeSearch]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void executeSearch({ name, cardClass, pitch, legalIn });
  };

  return (
    <div className="flex flex-col gap-4">
      <CardSearchFilters
        name={name}
        cardClass={cardClass}
        pitch={pitch}
        legalIn={legalIn}
        onNameChange={setName}
        onClassChange={setCardClass}
        onPitchChange={setPitch}
        onLegalInChange={setLegalIn}
        onSubmit={handleSubmit}
      />

      {statusFlags.offlineFallback && statusFlags.fromCache && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-pitch-yellow/40 bg-pitch-yellow/10 px-3 py-2 text-xs text-cashmere"
        >
          <Database className="h-4 w-4 shrink-0 text-pitch-yellow" aria-hidden="true" />
          <span>Exibindo resultados salvos no cache offline do navegador.</span>
        </div>
      )}

      {statusFlags.offlineFallback && !statusFlags.fromCache && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-pitch-red/40 bg-pitch-red/10 px-3 py-2 text-xs text-cashmere"
        >
          <WifiOff className="h-4 w-4 shrink-0 text-pitch-red" aria-hidden="true" />
          <span>Sem conexão no momento e sem cartas salvas para essa consulta.</span>
        </div>
      )}

      {isLoading && (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted">
          <Loader2 className="h-5 w-5 animate-spin text-gold" aria-hidden="true" />
          <span>Consultando cartas...</span>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="rounded-xl border border-pitch-red/40 bg-slate p-4 text-center text-sm text-cashmere">
          {errorMessage}
        </div>
      )}

      {!isLoading && !errorMessage && cards.length === 0 && (
        <div className="rounded-xl border border-cashmere/10 bg-slate p-6 text-center">
          <p className="font-display text-base font-semibold text-cashmere">
            Nenhuma carta encontrada
          </p>
          <p className="mt-1 text-sm text-muted">
            Ajuste o nome ou os filtros de classe, pitch e formato para tentar novamente.
          </p>
        </div>
      )}

      {!isLoading && cards.length > 0 && (
        <div className="flex flex-col gap-3">
          {cards.map((card) => (
            <CardListItem
              key={card.id}
              card={card}
              activeDeck={activeDeck}
              onAddToDeck={onAddToDeck}
            />
          ))}
        </div>
      )}
    </div>
  );
}
