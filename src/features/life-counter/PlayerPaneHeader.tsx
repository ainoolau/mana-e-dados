import { Clock, Sparkles, UserRound } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';

interface PlayerPaneHeaderProps {
  seatTitle: string;
  heroSubtitle: string;
  roundTime: string;
  isLowTime: boolean;
  isExpired: boolean;
  isPaused: boolean;
  showPitchTracker: boolean;
  resourcesOpen: boolean;
  floatingPitch: number;
  actionPoints: number;
  onOpenHeroPicker: () => void;
  onToggleResources: () => void;
}

/**
 * Top bar for each tabletop pane showing player identity, dual-visibility round clock,
 * and optional progressive-disclosure Pitch/AP trigger.
 */
export function PlayerPaneHeader({
  seatTitle,
  heroSubtitle,
  roundTime,
  isLowTime,
  isExpired,
  isPaused,
  showPitchTracker,
  resourcesOpen,
  floatingPitch,
  actionPoints,
  onOpenHeroPicker,
  onToggleResources,
}: PlayerPaneHeaderProps) {
  const hasActiveResources = floatingPitch > 0 || actionPoints !== 1;
  const roundClockTone = isExpired
    ? 'text-pitch-red'
    : isLowTime
      ? 'text-pitch-yellow'
      : 'text-gold';

  return (
    <div className="pointer-events-none relative z-20 px-3 pt-2.5">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(15);
            onOpenHeroPicker();
          }}
          className="pointer-events-auto flex min-h-9 min-w-0 max-w-[58%] items-center gap-1.5 rounded-full border border-cashmere/15 bg-obsidian/65 px-2.5 py-1 text-left backdrop-blur-md transition-colors hover:border-gold/45 active:scale-95 touch-manipulation"
        >
          <UserRound className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
          <span className="truncate font-serif text-xs font-semibold text-cashmere">
            {seatTitle}
          </span>
          <span className="text-muted">·</span>
          <span className="truncate text-[11px] text-rose">{heroSubtitle}</span>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          <div
            aria-label={`Relógio da rodada ${roundTime}${isPaused ? ', pausado' : ''}${isExpired ? ', tempo esgotado' : ''}`}
            className="flex min-h-9 items-center gap-1.5 rounded-full border border-cashmere/15 bg-obsidian/65 px-2.5 py-1 font-display text-[11px] font-semibold tabular-nums backdrop-blur-md"
          >
            <Clock className={`h-3 w-3 shrink-0 ${roundClockTone}`} aria-hidden="true" />
            <span className={roundClockTone}>{roundTime}</span>
            {isPaused && (
              <span className="rounded-full bg-pitch-yellow/15 px-1.5 py-0.5 text-[10px] font-semibold text-pitch-yellow">
                Pausado
              </span>
            )}
            {isExpired && (
              <span className="rounded-full bg-pitch-red/20 px-1.5 py-0.5 text-[10px] font-semibold text-pitch-red">
                Tempo
              </span>
            )}
          </div>

          {showPitchTracker && (
            <button
              type="button"
              aria-label={`Abrir Pitch e AP de ${seatTitle}`}
              aria-expanded={resourcesOpen}
              onClick={() => {
                triggerHaptic(15);
                onToggleResources();
              }}
              className={`pointer-events-auto flex min-h-9 min-w-9 items-center justify-center gap-1 rounded-full border px-2 text-xs font-semibold backdrop-blur-md transition-all active:scale-95 touch-manipulation ${
                hasActiveResources || resourcesOpen
                  ? 'border-gold/55 bg-elevated/90 text-gold shadow-tactile'
                  : 'border-cashmere/15 bg-obsidian/65 text-muted hover:text-cashmere'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {hasActiveResources && (
                <span className="font-display text-[11px] tabular-nums">
                  {floatingPitch}P
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
