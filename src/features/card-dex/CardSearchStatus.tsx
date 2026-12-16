import { Database, Loader2, WifiOff } from 'lucide-react';

interface CardSearchStatusProps {
  isLoading: boolean;
  errorMessage: string | null;
  cardsCount: number;
  totalCards: number;
  fromCache: boolean;
  offlineFallback: boolean;
}

/**
 * Renders search result count, offline IndexedDB cache indicators, loading spinner, and empty/error states.
 */
export function CardSearchStatus({
  isLoading,
  errorMessage,
  cardsCount,
  totalCards,
  fromCache,
  offlineFallback,
}: CardSearchStatusProps) {
  return (
    <>
      {!isLoading && totalCards > 0 && (
        <div className="flex items-center justify-between px-1 text-xs text-muted tabular-nums">
          <span>
            Exibindo <strong className="text-cashmere">{cardsCount}</strong> de{' '}
            <strong className="text-gold">{totalCards.toLocaleString('pt-BR')}</strong> cartas
            oficiais
          </span>
          {fromCache && <span className="text-pitch-yellow">Cache local</span>}
        </div>
      )}

      {offlineFallback && fromCache && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-pitch-yellow/40 bg-pitch-yellow/10 px-3 py-2 text-xs text-cashmere"
        >
          <Database className="h-4 w-4 shrink-0 text-pitch-yellow" aria-hidden="true" />
          <span>Exibindo cartas salvas localmente para uso sem internet.</span>
        </div>
      )}

      {offlineFallback && !fromCache && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-pitch-red/40 bg-pitch-red/10 px-3 py-2 text-xs text-cashmere"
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
        <div className="rounded-2xl border border-pitch-red/40 bg-slate p-4 text-center text-sm text-cashmere">
          {errorMessage}
        </div>
      )}

      {!isLoading && !errorMessage && cardsCount === 0 && (
        <div className="rounded-2xl border border-cashmere/10 bg-slate p-6 text-center">
          <p className="font-display text-base font-semibold text-cashmere">
            Nenhuma carta encontrada
          </p>
          <p className="mt-1 text-sm text-muted">
            Ajuste o nome ou os filtros de tipo, classe, pitch e formato.
          </p>
        </div>
      )}
    </>
  );
}
