import { ArrowLeft, Feather, Sparkles, TimerReset, UserRound, Users } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { useFabGameStore } from '../../stores/useFabGameStore';
import { useJournalStore } from '../../stores/useJournalStore';
import type { FabFormat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { MatchEndPanel } from './MatchEndPanel';

interface MatchTabPanelProps {
  onStartFormat: (format: FabFormat) => void;
  onOpenHeroes: () => void;
  onResetTimer: () => void;
  onRematch: () => void;
  onCloseSheet: () => void;
  onReturnToSetup?: () => void;
}

const FORMAT_OPTIONS = [
  { id: 'young', title: 'Young', meta: '35:00 · Heróis Young' },
  { id: 'adult', title: 'Adult', meta: '55:00 · Heróis Adult' },
] as const;

/**
 * Opponent selector, Young/Adult format & timer controls, hero picker shortcut,
 * and tabletop preferences (Pitch/AP overlay and post-match timeline auto-fill).
 */
export function MatchTabPanel({
  onStartFormat,
  onOpenHeroes,
  onResetTimer,
  onRematch,
  onCloseSheet,
  onReturnToSetup,
}: MatchTabPanelProps) {
  const format = useFabGameStore((state) => state.format);
  const matchStatus = useFabGameStore((state) => state.matchStatus);
  const opponentName = useFabGameStore((state) => state.opponentName);
  const setOpponentName = useFabGameStore((state) => state.setOpponentName);
  const showPitchTracker = useFabGameStore((state) => state.showPitchTracker);
  const setShowPitchTracker = useFabGameStore((state) => state.setShowPitchTracker);
  const returnToSetup = useFabGameStore((state) => state.returnToSetup);
  const autoFillJournalNotes = useAppStore((state) => state.autoFillJournalNotes);
  const setAutoFillJournalNotes = useAppStore((state) => state.setAutoFillJournalNotes);
  const opponents = useJournalStore((state) => state.opponents);
  const handleReturn = onReturnToSetup ?? returnToSetup;

  const toggles = [
    {
      label: 'Mostrar tracker de Pitch / AP na mesa',
      checked: showPitchTracker,
      icon: Sparkles,
      onToggle: () => setShowPitchTracker(!showPitchTracker),
    },
    {
      label: 'Pré-preencher notas pós-partida com linha do tempo',
      checked: autoFillJournalNotes,
      icon: Feather,
      onToggle: () => setAutoFillJournalNotes(!autoFillJournalNotes),
    },
  ];

  return (
    <div className="space-y-3.5">
      <div>
        <label
          htmlFor="table-opponent-name"
          className="flex items-center gap-1.5 text-xs font-semibold text-muted uppercase"
        >
          <UserRound className="h-3.5 w-3.5 text-rose" aria-hidden="true" />
          <span>Quem está jogando contra você?</span>
        </label>
        <input
          id="table-opponent-name"
          type="text"
          value={opponentName}
          onChange={(event) => setOpponentName(event.target.value)}
          placeholder="Nome do oponente (puxa direto pro Diário)"
          className="mt-1.5 min-h-11 w-full rounded-xl border border-cashmere/15 bg-obsidian/70 px-3 text-sm text-cashmere placeholder:text-muted"
        />
        {opponents.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {opponents.slice(0, 6).map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => { triggerHaptic(15); setOpponentName(person.name); }}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors touch-manipulation ${
                  opponentName.trim().toLowerCase() === person.name.trim().toLowerCase()
                    ? 'border-gold bg-elevated text-gold'
                    : 'border-cashmere/15 bg-obsidian/60 text-cashmere/85'
                }`}
              >
                {person.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-muted uppercase">Modo e Relógio</p>
          <button
            type="button"
            onClick={() => { triggerHaptic(15); onResetTimer(); }}
            className="flex min-h-8 items-center gap-1 rounded-full border border-cashmere/15 bg-obsidian/65 px-2.5 text-[11px] font-semibold text-cashmere/85 transition-colors hover:border-gold/45 hover:text-gold active:scale-95 touch-manipulation"
          >
            <TimerReset className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>Resetar Relógio</span>
          </button>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          {FORMAT_OPTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onStartFormat(item.id)}
              className={`flex min-h-12 flex-col items-center justify-center rounded-xl border px-3 py-2 text-xs font-semibold active:scale-95 touch-manipulation ${
                format === item.id
                  ? 'border-gold bg-elevated text-gold'
                  : 'border-cashmere/15 bg-obsidian/60 text-cashmere'
              }`}
            >
              <span>{item.title}</span>
              <span className="text-[11px] text-muted">{item.meta}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => { triggerHaptic(15); onOpenHeroes(); }}
          className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-gold/30 bg-obsidian/70 px-3 text-xs font-semibold text-cashmere transition-colors hover:border-gold/60 hover:text-gold active:scale-98 touch-manipulation"
        >
          <Users className="h-4 w-4 text-gold" aria-hidden="true" />
          <span>Trocar Heróis da Mesa</span>
        </button>
      </div>

      <div className="space-y-2">
        {toggles.map(({ label, checked, icon: Icon, onToggle }) => (
          <button
            key={label}
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => { triggerHaptic(15); onToggle(); }}
            className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border border-cashmere/15 bg-obsidian/60 px-3.5 py-2.5 text-left transition-colors hover:border-gold/35 active:scale-99 touch-manipulation"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-cashmere">
              <Icon className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>{label}</span>
            </span>
            <span
              aria-hidden="true"
              className={`flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors ${
                checked
                  ? 'border-gold/60 bg-thyme justify-end'
                  : 'border-cashmere/20 bg-slate justify-start'
              }`}
            >
              <span className="h-4.5 w-4.5 rounded-full bg-cashmere shadow-tactile" />
            </span>
          </button>
        ))}
      </div>

      {matchStatus === 'playing' ? (
        <MatchEndPanel
          onRematch={onRematch}
          onReturnToSetup={handleReturn}
          onCloseSheet={onCloseSheet}
        />
      ) : (
        <button
          type="button"
          onClick={() => { triggerHaptic(20); handleReturn(); }}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-cashmere/15 bg-obsidian/70 px-3 text-xs font-semibold text-cashmere transition-colors hover:border-gold/45 hover:text-gold active:scale-98 touch-manipulation"
        >
          <ArrowLeft className="h-4 w-4 text-rose" aria-hidden="true" />
          <span>Voltar para Configurar Combate</span>
        </button>
      )}
    </div>
  );
}
