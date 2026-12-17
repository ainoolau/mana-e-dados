import { Feather } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { triggerHaptic } from '../../utils/haptics';

interface MatchupNotesFieldProps {
  notes: string;
  onChange: (value: string) => void;
  suggestedNotes?: string;
  showAutoFillToggle: boolean;
}

/**
 * Notes textarea with persistent user preference toggle to auto-fill or skip
 * the post-match life timeline summary.
 */
export function MatchupNotesField({
  notes,
  onChange,
  suggestedNotes,
  showAutoFillToggle,
}: MatchupNotesFieldProps) {
  const autoFillJournalNotes = useAppStore((state) => state.autoFillJournalNotes);
  const setAutoFillJournalNotes = useAppStore((state) => state.setAutoFillJournalNotes);

  const handleToggleAutoFill = () => {
    triggerHaptic(15);
    const nextEnabled = !autoFillJournalNotes;
    setAutoFillJournalNotes(nextEnabled);

    if (!suggestedNotes) {
      return;
    }
    if (nextEnabled && notes.trim().length === 0) {
      onChange(suggestedNotes);
    } else if (!nextEnabled && notes.trim() === suggestedNotes.trim()) {
      onChange('');
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="matchup-notes" className="text-xs font-medium text-cashmere">
        Notas (sideboard, jogadas-chave e aprendizados)
      </label>

      {showAutoFillToggle && (
        <button
          type="button"
          role="switch"
          aria-checked={autoFillJournalNotes}
          onClick={handleToggleAutoFill}
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-cashmere/15 bg-obsidian/55 px-3 py-2 text-left transition-colors hover:border-gold/35 active:scale-99 touch-manipulation"
        >
          <span className="flex items-center gap-2 text-xs text-cashmere/90">
            <Feather className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
            <span>Pré-preencher com linha do tempo da partida</span>
          </span>
          <span
            aria-hidden="true"
            className={`flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors ${
              autoFillJournalNotes
                ? 'border-gold/60 bg-thyme justify-end'
                : 'border-cashmere/20 bg-slate justify-start'
            }`}
          >
            <span className="h-4.5 w-4.5 rounded-full bg-cashmere shadow-tactile" />
          </span>
        </button>
      )}

      <textarea
        id="matchup-notes"
        rows={6}
        value={notes}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Cartas de sideboard, linhas de jogo e pontos de atenção..."
        className="rounded-xl border border-cashmere/15 bg-elevated p-3 text-sm leading-relaxed text-cashmere placeholder:text-muted"
      />
    </div>
  );
}
