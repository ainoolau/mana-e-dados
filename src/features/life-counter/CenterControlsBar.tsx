import {
  Dices,
  Feather,
  History,
  Pause,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';

interface CenterControlsBarProps {
  formattedTime: string;
  isTimerRunning: boolean;
  isLowTime: boolean;
  isExpired: boolean;
  historyCount: number;
  onToggleTimer: () => void;
  onOpenHistory: () => void;
  onOpenFirstPlayer: () => void;
  onOpenSetup: () => void;
  onAnnotateMatch: () => void;
}

/**
 * Slim jewel-like center divider bar holding only real Flesh and Blood tabletop utilities.
 */
export function CenterControlsBar({
  formattedTime,
  isTimerRunning,
  isLowTime,
  isExpired,
  historyCount,
  onToggleTimer,
  onOpenHistory,
  onOpenFirstPlayer,
  onOpenSetup,
  onAnnotateMatch,
}: CenterControlsBarProps) {
  const timerColorClass = isExpired
    ? 'text-pitch-red'
    : isLowTime
      ? 'text-pitch-yellow'
      : isTimerRunning
        ? 'text-gold'
        : 'text-cashmere';

  return (
    <div className="relative z-30 flex shrink-0 items-center justify-center px-3 py-1.5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-gold/35 to-transparent"
      />

      <div className="relative flex w-full max-w-md items-center justify-between gap-1 rounded-full border border-gold/35 bg-slate/92 px-2 py-1 backdrop-blur-md shadow-jewel">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(15);
            onToggleTimer();
          }}
          aria-label={isTimerRunning ? 'Pausar relógio da rodada' : 'Iniciar relógio da rodada'}
          className={`flex min-h-11 items-center gap-1.5 rounded-full px-3 font-display text-sm font-semibold tabular-nums transition-colors active:scale-95 touch-manipulation ${timerColorClass}`}
        >
          {isTimerRunning ? (
            <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{formattedTime}</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onOpenHistory();
            }}
            aria-label="Abrir histórico de vida"
            className="relative flex min-h-11 min-w-11 items-center justify-center rounded-full text-cashmere/85 transition-colors hover:bg-elevated hover:text-gold active:scale-95 touch-manipulation"
          >
            <History className="h-4.5 w-4.5" aria-hidden="true" />
            {historyCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onOpenFirstPlayer();
            }}
            aria-label="Sortear quem começa"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-cashmere/85 transition-colors hover:bg-elevated hover:text-gold active:scale-95 touch-manipulation"
          >
            <Dices className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onOpenSetup();
            }}
            aria-label="Configurar partida, heróis e cores"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-cashmere/85 transition-colors hover:bg-elevated hover:text-gold active:scale-95 touch-manipulation"
          >
            <SlidersHorizontal className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onAnnotateMatch();
            }}
            aria-label="Anotar partida no diário"
            className="flex min-h-11 items-center gap-1.5 rounded-full border border-gold/30 bg-thyme px-3 text-xs font-semibold text-cashmere transition-colors hover:bg-thyme-hover active:scale-95 touch-manipulation"
          >
            <Feather className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>Anotar</span>
          </button>
        </div>
      </div>
    </div>
  );
}
