import { Plus, Search, X } from 'lucide-react';
import { useState } from 'react';
import {
  filterMatchupEntries,
  summarizeMatchupOutcomes,
} from '../../domain/journalFilters';
import type { MatchupEntry, OpponentProfile } from '../../types/journal';
import { MatchupEntryCard } from './MatchupEntryCard';
import { OpponentHeaderCard } from './OpponentHeaderCard';

interface OpponentDetailViewProps {
  opponent: OpponentProfile;
  entries: MatchupEntry[];
  onBack: () => void;
  onUpdateOpponent: (updates: {
    name?: string;
    mainHero?: string;
    generalNotes?: string;
  }) => void;
  onDeleteOpponent: () => void;
  onNewMatchup: () => void;
  onEditMatchup: (entry: MatchupEntry) => void;
  onDeleteMatchup: (id: string) => void;
}

/**
 * Individual opponent dossier with auto-saved general notes, filters, and matchup log.
 */
export function OpponentDetailView({
  opponent,
  entries,
  onBack,
  onUpdateOpponent,
  onDeleteOpponent,
  onNewMatchup,
  onEditMatchup,
  onDeleteMatchup,
}: OpponentDetailViewProps) {
  const [query, setQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const opponentEntries = filterMatchupEntries(entries, { opponentId: opponent.id });
  const filteredEntries = filterMatchupEntries(entries, {
    opponentId: opponent.id,
    query,
    date: dateFilter,
  });
  const summary = summarizeMatchupOutcomes(opponentEntries);

  return (
    <section
      aria-label={`Ficha de ${opponent.name}`}
      className="mx-auto flex w-full max-w-2xl flex-col gap-4 pb-6"
    >
      <OpponentHeaderCard
        opponent={opponent}
        summary={summary}
        onBack={onBack}
        onUpdate={(updates) => onUpdateOpponent(updates)}
        onDelete={onDeleteOpponent}
      />

      <div className="flex flex-col gap-2 rounded-xl border border-cashmere/10 bg-slate p-4 shadow-tactile">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`general-notes-${opponent.id}`}
            className="font-display text-sm font-semibold text-gold"
          >
            Anotações Gerais
          </label>
          <span className="text-xs text-heal-teal">Salvo automaticamente</span>
        </div>
        <textarea
          id={`general-notes-${opponent.id}`}
          rows={3}
          value={opponent.generalNotes}
          onChange={(event) => onUpdateOpponent({ generalNotes: event.target.value })}
          placeholder="Hábitos de jogo, ritmo, tendências de blefe ou cartas favoritas..."
          className="rounded-lg border border-cashmere/15 bg-elevated p-3 text-sm leading-relaxed text-cashmere placeholder:text-muted"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold tracking-tight text-cashmere">
          Histórico de Confrontos
        </h2>
        <button
          type="button"
          onClick={onNewMatchup}
          className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-thyme px-4 text-sm font-medium text-cashmere shadow-tactile transition-colors duration-100 hover:bg-thyme-hover touch-manipulation"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Novo Confronto</span>
        </button>
      </div>

      {opponentEntries.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filtrar por matchup ou notas..."
              aria-label="Filtrar confrontos por texto"
              className="min-h-12 w-full rounded-lg border border-cashmere/10 bg-slate pl-10 pr-3 text-sm text-cashmere placeholder:text-muted"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              aria-label="Filtrar confrontos por data"
              className="min-h-12 flex-1 rounded-lg border border-cashmere/10 bg-slate px-3 text-sm text-cashmere"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                aria-label="Limpar filtro de data"
                className="flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-cashmere/15 bg-elevated text-cashmere touch-manipulation"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {opponentEntries.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-cashmere/10 bg-slate p-6 text-center shadow-tactile">
          <p className="text-sm leading-relaxed text-muted">
            Nenhum confronto registrado com {opponent.name} ainda.
          </p>
          <button
            type="button"
            onClick={onNewMatchup}
            className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-thyme px-4 text-sm font-medium text-cashmere hover:bg-thyme-hover touch-manipulation"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Registrar primeiro confronto</span>
          </button>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="rounded-xl border border-cashmere/10 bg-slate p-5 text-center text-sm text-muted">
          Nenhum confronto corresponde aos filtros aplicados.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredEntries.map((entry) => (
            <MatchupEntryCard
              key={entry.id}
              entry={entry}
              onEdit={onEditMatchup}
              onDelete={onDeleteMatchup}
            />
          ))}
        </div>
      )}
    </section>
  );
}
