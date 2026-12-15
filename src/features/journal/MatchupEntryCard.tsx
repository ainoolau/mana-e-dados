import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { MatchupEntry } from '../../types/journal';
import { formatIsoDateBr, getOutcomeStyle } from './accentStyles';

interface MatchupEntryCardProps {
  entry: MatchupEntry;
  onEdit: (entry: MatchupEntry) => void;
  onDelete: (id: string) => void;
}

/**
 * Chronological matchup log card with outcome badge, notes, edit, and confirmed delete.
 */
export function MatchupEntryCard({ entry, onEdit, onDelete }: MatchupEntryCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const outcomeStyle = getOutcomeStyle(entry.outcome);

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-cashmere/10 bg-slate p-4 shadow-tactile">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${outcomeStyle.badgeClass}`}
            >
              {outcomeStyle.label}
            </span>
            <time dateTime={entry.date} className="text-xs text-muted tabular-nums">
              {formatIsoDateBr(entry.date)}
            </time>
          </div>
          <h3 className="mt-1.5 font-display text-base font-semibold tracking-tight text-cashmere">
            {entry.matchup}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label={`Editar confronto ${entry.matchup}`}
            onClick={() => onEdit(entry)}
            className="flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-cashmere/10 bg-elevated text-cashmere transition-colors duration-100 hover:border-gold/45 touch-manipulation"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={`Excluir confronto ${entry.matchup}`}
            onClick={() => setConfirmDelete((prev) => !prev)}
            className="flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-cashmere/10 bg-elevated text-pitch-red transition-colors duration-100 hover:border-pitch-red/45 touch-manipulation"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {entry.notes.trim() ? (
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-cashmere/90">
          {entry.notes}
        </p>
      ) : (
        <p className="text-xs italic text-muted">Sem notas adicionais neste confronto.</p>
      )}

      {confirmDelete && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-pitch-red/45 bg-obsidian p-3">
          <span className="text-xs font-medium text-cashmere">
            Remover este registro de confronto?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="min-h-12 rounded-lg border border-cashmere/15 bg-elevated px-3 text-xs font-medium text-cashmere touch-manipulation"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => onDelete(entry.id)}
              className="min-h-12 rounded-lg bg-pitch-red px-3 text-xs font-semibold text-cashmere touch-manipulation"
            >
              Confirmar
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
