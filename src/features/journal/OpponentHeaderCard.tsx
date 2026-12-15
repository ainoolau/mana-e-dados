import { ArrowLeft, Check, Pencil, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { MatchupOutcomeSummary } from '../../domain/journalFilters';
import type { OpponentProfile } from '../../types/journal';
import { getAccentStyle } from './accentStyles';

interface OpponentHeaderCardProps {
  opponent: OpponentProfile;
  summary: MatchupOutcomeSummary;
  onBack: () => void;
  onUpdate: (updates: { name: string; mainHero?: string }) => void;
  onDelete: () => void;
}

/**
 * Editable opponent profile header with accent bar, V/D/T stats, and confirmed deletion.
 */
export function OpponentHeaderCard({
  opponent,
  summary,
  onBack,
  onUpdate,
  onDelete,
}: OpponentHeaderCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [name, setName] = useState(opponent.name);
  const [mainHero, setMainHero] = useState(opponent.mainHero ?? '');
  const accent = getAccentStyle(opponent.accentColor);

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) return;
    onUpdate({ name: name.trim(), mainHero: mainHero.trim() || undefined });
    setIsEditing(false);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-cashmere/10 bg-slate shadow-tactile">
      <div className={`h-1.5 w-full ${accent.barClass}`} aria-hidden="true" />
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label="Voltar para lista de oponentes"
              className="inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-lg border border-cashmere/15 bg-elevated text-cashmere touch-manipulation"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-xl font-semibold tracking-tight text-cashmere">
                {opponent.name}
              </h1>
              <p className="truncate text-xs text-muted">
                {opponent.mainHero ? opponent.mainHero : 'Herói principal não definido'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="Editar dados do oponente"
              onClick={() => {
                setName(opponent.name);
                setMainHero(opponent.mainHero ?? '');
                setIsEditing((prev) => !prev);
              }}
              className="flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-cashmere/10 bg-elevated text-cashmere hover:border-gold/45 touch-manipulation"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Excluir oponente"
              onClick={() => setConfirmDelete((prev) => !prev)}
              className="flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-cashmere/10 bg-elevated text-pitch-red hover:border-pitch-red/45 touch-manipulation"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
          <span className="rounded-md border border-heal-teal/45 bg-heal-teal/20 px-2.5 py-1 font-medium text-cashmere">
            {summary.wins} Vitórias
          </span>
          <span className="rounded-md border border-pitch-red/45 bg-pitch-red/20 px-2.5 py-1 font-medium text-cashmere">
            {summary.losses} Derrotas
          </span>
          <span className="rounded-md border border-pitch-yellow/45 bg-pitch-yellow/20 px-2.5 py-1 font-medium text-cashmere">
            {summary.practices} Treinos
          </span>
        </div>

        {isEditing && (
          <form onSubmit={handleSave} className="flex flex-col gap-2 border-t border-cashmere/10 pt-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                required
                aria-label="Nome do oponente"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome"
                className="min-h-12 rounded-lg border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere"
              />
              <input
                type="text"
                aria-label="Herói principal"
                value={mainHero}
                onChange={(e) => setMainHero(e.target.value)}
                placeholder="Herói principal (opcional)"
                className="min-h-12 rounded-lg border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="min-h-12 rounded-lg border border-cashmere/15 bg-elevated px-3 text-xs font-medium text-cashmere touch-manipulation"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex min-h-12 items-center gap-1 rounded-lg bg-thyme px-4 text-xs font-medium text-cashmere hover:bg-thyme-hover touch-manipulation"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Salvar</span>
              </button>
            </div>
          </form>
        )}

        {confirmDelete && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-pitch-red/45 bg-obsidian p-3">
            <span className="text-xs font-medium text-cashmere">
              Excluir {opponent.name} e todos os {summary.total} confrontos?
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
                onClick={onDelete}
                className="min-h-12 rounded-lg bg-pitch-red px-3 text-xs font-semibold text-cashmere touch-manipulation"
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
