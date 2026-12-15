import { useEffect, useRef, useState } from 'react';
import { useFabGameStore } from '../../stores/useFabGameStore';
import type { PlayerSeat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { formatLifeDelta, getSeatDisplayName } from './lifeCounterHelpers';
import { TurnResourceBar } from './TurnResourceBar';

interface PlayerPaneProps {
  seat: PlayerSeat;
  rotated?: boolean;
  className?: string;
}

const DELTA_HIDE_DELAY_MS = 1500;

const LIFE_BTN_BASE =
  'flex min-h-12 min-w-12 items-center justify-center rounded-xl border font-display text-base font-bold shadow-tactile transition-transform duration-100 active:scale-95 touch-manipulation';

/**
 * Half-screen player counter panel with life controls, transient delta, and turn resources.
 */
export function PlayerPane({ seat, rotated = false, className = '' }: PlayerPaneProps) {
  const player = useFabGameStore((state) => state.players[seat]);
  const adjustLife = useFabGameStore((state) => state.adjustLife);

  const [pendingDelta, setPendingDelta] = useState<number | null>(null);
  const deltaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (deltaTimerRef.current !== null) {
        clearTimeout(deltaTimerRef.current);
      }
    };
  }, []);

  const handleAdjustLife = (delta: number) => {
    adjustLife(seat, delta);
    triggerHaptic(15);

    if (deltaTimerRef.current !== null) {
      clearTimeout(deltaTimerRef.current);
    }

    setPendingDelta((prev) => {
      const next = (prev ?? 0) + delta;
      return next === 0 ? null : next;
    });

    deltaTimerRef.current = setTimeout(() => {
      setPendingDelta(null);
      deltaTimerRef.current = null;
    }, DELTA_HIDE_DELAY_MS);
  };

  const displayName = getSeatDisplayName(seat, player.heroName);
  const lifeColorClass = player.life === 0 ? 'text-pitch-red' : 'text-cashmere';
  const deltaColorClass =
    pendingDelta !== null && pendingDelta > 0 ? 'text-heal-teal' : 'text-pitch-red';

  return (
    <section
      aria-label={`Painel de vida: ${displayName}`}
      className={`flex w-full flex-col justify-between overflow-hidden px-2 py-1.5 ${
        rotated ? 'rotate-180' : ''
      } ${className}`}
    >
      <div className="flex items-center justify-between px-1">
        <span className="truncate text-xs font-semibold uppercase tracking-wide text-muted">
          {displayName}
        </span>
        <span className="text-xs font-medium text-muted tabular-nums">
          Inicial: {player.startingLife}
        </span>
      </div>

      <div className="flex w-full items-center justify-between gap-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleAdjustLife(-5)}
            aria-label={`Remover 5 de vida de ${displayName}`}
            className={`${LIFE_BTN_BASE} border-pitch-red/35 bg-elevated text-pitch-red`}
          >
            -5
          </button>
          <button
            type="button"
            onClick={() => handleAdjustLife(-1)}
            aria-label={`Remover 1 de vida de ${displayName}`}
            className={`${LIFE_BTN_BASE} border-cashmere/15 bg-elevated text-cashmere`}
          >
            -1
          </button>
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-center justify-center">
          <span
            aria-live="polite"
            aria-label={`Vida atual de ${displayName}: ${player.life}`}
            className={`font-display text-[clamp(3.25rem,13vw,4.75rem)] font-bold leading-none tracking-tight tabular-nums ${lifeColorClass}`}
          >
            {player.life}
          </span>
          <span
            aria-hidden={pendingDelta === null}
            className={`mt-0.5 h-5 font-display text-sm font-bold leading-5 tabular-nums ${
              pendingDelta === null ? 'invisible' : deltaColorClass
            }`}
          >
            {pendingDelta !== null ? formatLifeDelta(pendingDelta) : '0'}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleAdjustLife(1)}
            aria-label={`Adicionar 1 de vida para ${displayName}`}
            className={`${LIFE_BTN_BASE} border-cashmere/15 bg-elevated text-cashmere`}
          >
            +1
          </button>
          <button
            type="button"
            onClick={() => handleAdjustLife(5)}
            aria-label={`Adicionar 5 de vida para ${displayName}`}
            className={`${LIFE_BTN_BASE} border-heal-teal/40 bg-elevated text-heal-teal`}
          >
            +5
          </button>
        </div>
      </div>

      <TurnResourceBar seat={seat} />
    </section>
  );
}
