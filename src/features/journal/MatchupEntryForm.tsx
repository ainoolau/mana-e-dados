import { ArrowLeft } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { getTodayIsoDate } from '../../domain/journalFilters';
import type { JournalDraftPrefill } from '../../stores/useAppStore';
import type { MatchupEntry, MatchupOutcome, OpponentProfile } from '../../types/journal';
import { MATCHUP_OUTCOME_OPTIONS } from './accentStyles';
import { OpponentSelectorField } from './OpponentSelectorField';

export interface MatchupFormPayload {
  opponentId: string;
  newOpponentName?: string;
  date: string;
  matchup: string;
  outcome: MatchupOutcome;
  notes: string;
}

interface MatchupEntryFormProps {
  opponents: OpponentProfile[];
  initialOpponentId?: string;
  lockedOpponentId?: string;
  entry?: MatchupEntry;
  prefill?: JournalDraftPrefill | null;
  onSubmit: (payload: MatchupFormPayload) => void;
  onCancel: () => void;
}

const INPUT_CLASS =
  'min-h-12 rounded-xl border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere placeholder:text-muted';

/**
 * Touch-first form to create or edit a matchup log entry with automatic table handoff prefill.
 */
export function MatchupEntryForm({
  opponents,
  initialOpponentId,
  lockedOpponentId,
  entry,
  prefill,
  onSubmit,
  onCancel,
}: MatchupEntryFormProps) {
  const defaultOpponentId =
    lockedOpponentId ?? entry?.opponentId ?? initialOpponentId ?? opponents[0]?.id ?? '';
  const initialMatchup =
    entry?.matchup ??
    (prefill?.playerHero || prefill?.opponentHero
      ? `${prefill.playerHero ?? 'Meu Herói'} vs ${prefill.opponentHero ?? 'Herói do Oponente'}`
      : '');

  const [opponentId, setOpponentId] = useState(defaultOpponentId);
  const [newOpponentName, setNewOpponentName] = useState(prefill?.opponentName ?? '');
  const [date, setDate] = useState(entry?.date ?? getTodayIsoDate());
  const [matchup, setMatchup] = useState(initialMatchup);
  const [outcome, setOutcome] = useState<MatchupOutcome>(entry?.outcome ?? prefill?.outcome ?? 'win');
  const [notes, setNotes] = useState(entry?.notes ?? prefill?.notes ?? '');

  const lockedOpponent = lockedOpponentId ? opponents.find((item) => item.id === lockedOpponentId) : undefined;
  const needsNewOpponent = !lockedOpponentId && opponents.length === 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!matchup.trim()) return;
    if (needsNewOpponent && !newOpponentName.trim()) return;
    if (!needsNewOpponent && !opponentId) return;

    onSubmit({
      opponentId,
      newOpponentName: needsNewOpponent ? newOpponentName.trim() : undefined,
      date: date || getTodayIsoDate(),
      matchup: matchup.trim(),
      outcome,
      notes,
    });
  };

  return (
    <section
      aria-label={entry ? 'Editar Confronto' : 'Novo Confronto'}
      className="mx-auto flex w-full max-w-2xl flex-col gap-4 pb-6"
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Voltar"
          className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-cashmere/15 bg-elevated text-cashmere touch-manipulation"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-cashmere">
            {entry ? 'Editar Confronto' : 'Registrar Confronto'}
          </h1>
          {lockedOpponent && (
            <p className="text-xs text-rose">Oponente: {lockedOpponent.name}</p>
          )}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-2xl border border-cashmere/10 bg-slate p-4 shadow-tactile"
      >
        {!lockedOpponentId && (
          <OpponentSelectorField
            opponents={opponents}
            opponentId={opponentId}
            newOpponentName={newOpponentName}
            onOpponentIdChange={setOpponentId}
            onNewOpponentNameChange={setNewOpponentName}
          />
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="matchup-date" className="text-xs font-medium text-cashmere">
              Data
            </label>
            <input
              id="matchup-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="matchup-title" className="text-xs font-medium text-cashmere">
              Matchup *
            </label>
            <input
              id="matchup-title"
              type="text"
              required
              value={matchup}
              onChange={(e) => setMatchup(e.target.value)}
              placeholder="Aurora vs Herói do Oponente"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-cashmere">Resultado</span>
          <div className="grid grid-cols-3 gap-2">
            {MATCHUP_OUTCOME_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={outcome === option.value}
                onClick={() => setOutcome(option.value)}
                className={`min-h-12 rounded-xl border px-3 text-sm font-medium transition-colors duration-100 active:scale-95 touch-manipulation ${
                  outcome === option.value
                    ? option.selectedButtonClass
                    : 'border-cashmere/15 bg-elevated text-muted hover:text-cashmere'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="matchup-notes" className="text-xs font-medium text-cashmere">
            Notas (sideboard, jogadas-chave e aprendizados)
          </label>
          <textarea
            id="matchup-notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Cartas de sideboard, linhas de jogo e pontos de atenção..."
            className="rounded-xl border border-cashmere/15 bg-elevated p-3 text-sm leading-relaxed text-cashmere placeholder:text-muted"
          />
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-12 rounded-xl border border-cashmere/15 bg-elevated px-4 text-sm font-medium text-cashmere touch-manipulation"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="min-h-12 rounded-xl border border-gold/30 bg-thyme px-5 text-sm font-semibold text-cashmere shadow-tactile transition-colors duration-100 hover:bg-thyme-hover touch-manipulation"
          >
            {entry ? 'Salvar Alterações' : 'Salvar Confronto'}
          </button>
        </div>
      </form>
    </section>
  );
}
