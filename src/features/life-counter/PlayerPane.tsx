import { Sparkles, UserRound } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useFabGameStore } from '../../stores/useFabGameStore';
import type { PlayerSeat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { FloatingResourcePill } from './FloatingResourcePill';
import { formatLifeDelta } from './lifeCounterHelpers';
import { useLifeTouchZones } from './useLifeTouchZones';

interface PlayerPaneProps {
  seat: PlayerSeat;
  rotated?: boolean;
  onOpenSetup: (initialTab: 'match' | 'heroes') => void;
}

/**
 * Clean full-art 1v1 tabletop pane with left/right touch zones (tap +-1, hold +-5)
 * and progressive-disclosure floating Pitch/AP pill.
 */
export function PlayerPane({ seat, rotated = false, onOpenSetup }: PlayerPaneProps) {
  const player = useFabGameStore((state) => state.players[seat]);
  const opponentName = useFabGameStore((state) => state.opponentName);
  const adjustLife = useFabGameStore((state) => state.adjustLife);
  const [resourcesOpen, setResourcesOpen] = useState(false);

  const { pendingDelta, pulseSide, startPress, endPress, cancelPress } =
    useLifeTouchZones((delta) => adjustLife(seat, delta));

  const seatTitle = seat === 'player' ? 'Illy' : opponentName.trim() || 'Oponente';
  const heroSubtitle = player.heroName?.trim() || 'Escolher herói';
  const hasActiveResources = player.floatingPitch > 0 || player.actionPoints !== 1;
  const deltaText = formatLifeDelta(pendingDelta);

  return (
    <section
      aria-label={`Painel de vida: ${seatTitle}`}
      className={`relative flex flex-1 min-h-0 w-full flex-col justify-between overflow-hidden select-none ${
        rotated ? 'rotate-180' : 'rotate-0'
      }`}
    >
      {player.heroImageUrl && (
        <img
          src={player.heroImageUrl}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_20%] opacity-55 transition-opacity duration-500"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/85 via-obsidian/45 to-obsidian/90"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-pitch-red/30 to-transparent transition-opacity duration-200 ${
          pulseSide === 'minus' ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-heal-teal/30 to-transparent transition-opacity duration-200 ${
          pulseSide === 'plus' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="absolute inset-0 z-10 grid grid-cols-2">
        <button
          type="button"
          aria-label={`Diminuir vida de ${seatTitle} (toque -1, segure -5)`}
          onPointerDown={() => startPress(-1)}
          onPointerUp={() => endPress(-1)}
          onPointerLeave={cancelPress}
          onPointerCancel={cancelPress}
          className="flex h-full w-full items-center justify-start pl-4 text-cashmere/60 transition-colors hover:text-cashmere active:text-pitch-red touch-manipulation"
        >
          <span className="flex h-12 w-10 items-center justify-center rounded-2xl border border-cashmere/10 bg-obsidian/35 font-display text-2xl font-medium backdrop-blur-xs">
            −
          </span>
        </button>

        <button
          type="button"
          aria-label={`Aumentar vida de ${seatTitle} (toque +1, segure +5)`}
          onPointerDown={() => startPress(1)}
          onPointerUp={() => endPress(1)}
          onPointerLeave={cancelPress}
          onPointerCancel={cancelPress}
          className="flex h-full w-full items-center justify-end pr-4 text-cashmere/60 transition-colors hover:text-cashmere active:text-heal-teal touch-manipulation"
        >
          <span className="flex h-12 w-10 items-center justify-center rounded-2xl border border-cashmere/10 bg-obsidian/35 font-display text-2xl font-medium backdrop-blur-xs">
            +
          </span>
        </button>
      </div>

      <div className="pointer-events-none relative z-20 flex items-start justify-between px-3.5 pt-3">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(15);
            onOpenSetup(seat === 'opponent' ? 'match' : 'heroes');
          }}
          className="pointer-events-auto flex min-h-9 max-w-[68%] items-center gap-1.5 rounded-full border border-cashmere/15 bg-obsidian/65 px-3 py-1 text-left backdrop-blur-md transition-colors hover:border-gold/45 active:scale-95 touch-manipulation"
        >
          <UserRound className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
          <span className="truncate font-serif text-sm font-semibold text-cashmere">
            {seatTitle}
          </span>
          <span className="text-muted">·</span>
          <span className="truncate text-xs text-rose">{heroSubtitle}</span>
        </button>

        <button
          type="button"
          aria-label={`Abrir Pitch e AP de ${seatTitle}`}
          aria-expanded={resourcesOpen}
          onClick={() => {
            triggerHaptic(15);
            setResourcesOpen((prev) => !prev);
          }}
          className={`pointer-events-auto flex min-h-9 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold backdrop-blur-md transition-all active:scale-95 touch-manipulation ${
            hasActiveResources || resourcesOpen
              ? 'border-gold/55 bg-elevated/90 text-gold shadow-tactile'
              : 'border-cashmere/15 bg-obsidian/65 text-muted hover:text-cashmere'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {hasActiveResources ? (
            <span className="font-display tabular-nums">
              {player.floatingPitch}P · {player.actionPoints}AP
            </span>
          ) : (
            <span>Pitch</span>
          )}
        </button>
      </div>

      <div className="pointer-events-none relative z-20 flex flex-1 flex-col items-center justify-center">
        <motion.span
          key={player.life}
          initial={{ scale: 1.09 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 460, damping: 26 }}
          className="font-display text-[clamp(4.4rem,18vw,6.25rem)] font-bold leading-none tracking-tight text-cashmere tabular-nums life-text-shadow"
        >
          {player.life}
        </motion.span>

        <div className="mt-1 h-6">
          <AnimatePresence>
            {deltaText && (
              <motion.span
                key={deltaText}
                initial={{ opacity: 0, y: 6, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className={`inline-block rounded-full border px-2.5 py-0.5 font-display text-sm font-bold tabular-nums backdrop-blur-md ${
                  pendingDelta > 0
                    ? 'border-heal-teal/40 bg-obsidian/75 text-heal-teal'
                    : 'border-pitch-red/40 bg-obsidian/75 text-pitch-red'
                }`}
              >
                {deltaText}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      <FloatingResourcePill
        seat={seat}
        isOpen={resourcesOpen}
        onClose={() => setResourcesOpen(false)}
      />
    </section>
  );
}
