import { ChevronRight, Plus, Search, Swords, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { summarizeMatchupOutcomes } from '../../domain/journalFilters';
import type { MatchupEntry, OpponentProfile } from '../../types/journal';
import { getAccentStyle, type JournalAccentColor } from './accentStyles';
import { OpponentCreateForm } from './OpponentCreateForm';

interface OpponentListPanelProps {
  opponents: OpponentProfile[];
  entries: MatchupEntry[];
  onSelectOpponent: (id: string) => void;
  onCreateOpponent: (input: {
    name: string;
    mainHero?: string;
    accentColor: JournalAccentColor;
  }) => void;
  onQuickMatchup: () => void;
}

/**
 * List of local opponents with quick search, V/D/T summaries, and compact creation form.
 */
export function OpponentListPanel({
  opponents,
  entries,
  onSelectOpponent,
  onCreateOpponent,
  onQuickMatchup,
}: OpponentListPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredOpponents = opponents.filter((opponent) => {
    if (!normalizedQuery) {
      return true;
    }
    return (
      opponent.name.toLowerCase().includes(normalizedQuery) ||
      (opponent.mainHero?.toLowerCase().includes(normalizedQuery) ?? false)
    );
  });

  return (
    <section
      aria-label="Caderno de Oponentes"
      className="mx-auto flex w-full max-w-2xl flex-col gap-4 pb-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-xl font-semibold tracking-tight text-cashmere">
            Caderno de Oponentes
          </h1>
          <p className="text-xs text-muted">
            Tendências, anotações gerais e histórico de matchups offline.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onQuickMatchup}
            className="inline-flex min-h-12 items-center gap-1.5 rounded-lg border border-cashmere/15 bg-elevated px-3 text-xs font-semibold text-cashmere shadow-tactile transition-all duration-100 hover:border-gold/45 active:scale-95 touch-manipulation sm:text-sm"
          >
            <Swords className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>Confronto</span>
          </button>
          <button
            type="button"
            onClick={() => setIsFormOpen((prev) => !prev)}
            className="inline-flex min-h-12 items-center gap-1.5 rounded-lg bg-thyme px-3 text-xs font-semibold text-cashmere shadow-tactile transition-all duration-100 hover:bg-thyme-hover active:scale-95 touch-manipulation sm:text-sm"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Oponente</span>
          </button>
        </div>
      </div>

      {isFormOpen && (
        <OpponentCreateForm
          onSubmit={(input) => {
            onCreateOpponent(input);
            setIsFormOpen(false);
          }}
          onCancel={() => setIsFormOpen(false)}
        />
      )}

      {opponents.length > 0 && (
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Buscar oponente ou herói..."
            aria-label="Buscar oponente ou herói"
            className="min-h-12 w-full rounded-lg border border-cashmere/10 bg-slate pl-10 pr-3 text-sm text-cashmere placeholder:text-muted"
          />
        </div>
      )}

      {opponents.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-cashmere/10 bg-slate p-6 text-center shadow-tactile">
          <p className="font-display text-base font-semibold text-cashmere">
            Nenhum oponente cadastrado ainda
          </p>
          <p className="text-sm leading-relaxed text-muted">
            Registre tendências, sideboard e histórico dos seus confrontos.
          </p>
          <button
            type="button"
            onClick={() => setIsFormOpen(true)}
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-thyme px-4 text-sm font-medium text-cashmere shadow-tactile transition-colors duration-100 hover:bg-thyme-hover touch-manipulation"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Adicionar primeiro oponente</span>
          </button>
        </div>
      ) : filteredOpponents.length === 0 ? (
        <div className="rounded-xl border border-cashmere/10 bg-slate p-5 text-center text-sm text-muted">
          Nenhum oponente encontrado para &ldquo;{searchQuery.trim()}&rdquo;.
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {filteredOpponents.map((opponent) => {
            const accent = getAccentStyle(opponent.accentColor);
            const summary = summarizeMatchupOutcomes(
              entries.filter((entry) => entry.opponentId === opponent.id),
            );
            return (
              <li key={opponent.id}>
                <button
                  type="button"
                  onClick={() => onSelectOpponent(opponent.id)}
                  className="flex min-h-12 w-full items-stretch overflow-hidden rounded-xl border border-cashmere/10 bg-slate text-left shadow-tactile transition-colors duration-100 hover:border-gold/45 touch-manipulation"
                >
                  <span className={`w-1.5 shrink-0 ${accent.barClass}`} aria-hidden="true" />
                  <div className="flex flex-1 items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-semibold text-cashmere">
                        {opponent.name}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {opponent.mainHero ? opponent.mainHero : 'Herói principal não definido'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-md border border-cashmere/10 bg-elevated px-2 py-1 text-xs font-medium text-cashmere tabular-nums">
                        {summary.total > 0
                          ? `${summary.wins}V · ${summary.losses}D · ${summary.practices}T`
                          : '0 jogos'}
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
