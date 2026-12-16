import { ArrowRightLeft } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { ResilientHeroArt } from '../../components/ResilientHeroArt';
import { getOvertimeBadgeLabel } from '../../domain/turnRules';
import { useBrandIdentity } from '../../hooks/useBrandIdentity';
import { useFabGameStore } from '../../stores/useFabGameStore';
import type { PlayerSeat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { FloatingResourcePill } from './FloatingResourcePill';
import { formatLifeDelta } from './lifeCounterHelpers';
import { PlayerPaneHeader } from './PlayerPaneHeader';
import { useLifeTouchZones } from './useLifeTouchZones';

interface PlayerPaneProps {
  seat: PlayerSeat;
  rotated?: boolean;
  roundTime: string;
  turnTime: string;
  isLowTime: boolean;
  isExpired: boolean;
  onOpenSetup: (initialTab: 'match' | 'heroes') => void;
}

const LIFE_ZONES = [
  { delta: -1, symbol: '−', cls: 'justify-start pl-4 active:text-pitch-red', verb: 'Diminuir' },
  { delta: 1, symbol: '+', cls: 'justify-end pr-4 active:text-heal-teal', verb: 'Aumentar' },
] as const;

/**
 * Clean full-art 1v1 tabletop pane with dual-visibility round/turn clock,
 * active-turn Pass Turn control, and optional progressive-disclosure Pitch/AP pill.
 */
export function PlayerPane({
  seat,
  rotated = false,
  roundTime,
  turnTime,
  isLowTime,
  isExpired,
  onOpenSetup,
}: PlayerPaneProps) {
  const player = useFabGameStore((state) => state.players[seat]);
  const opponentName = useFabGameStore((state) => state.opponentName);
  const turnNumber = useFabGameStore((state) => state.turnNumber);
  const activeSeat = useFabGameStore((state) => state.activeSeat);
  const isTurnTimerPaused = useFabGameStore((state) => state.isTurnTimerPaused);
  const endOfRound = useFabGameStore((state) => state.endOfRound);
  const overtimeTurnsRemaining = useFabGameStore((state) => state.overtimeTurnsRemaining);
  const showPitchTracker = useFabGameStore((state) => state.showPitchTracker);
  const adjustLife = useFabGameStore((state) => state.adjustLife);
  const passTurn = useFabGameStore((state) => state.passTurn);
  const [resourcesOpen, setResourcesOpen] = useState(false);

  const { pendingDelta, pulseSide, startPress, endPress, cancelPress } =
    useLifeTouchZones((delta) => adjustLife(seat, delta));

  const brand = useBrandIdentity();
  const isActiveTurn = activeSeat === seat;
  const seatTitle =
    seat === 'player' ? brand.playerSeatName : opponentName.trim() || 'Oponente';
  const heroSubtitle = player.heroName?.trim() || 'Escolher herói';
  const deltaText = formatLifeDelta(pendingDelta);
  const overtimeLabel = getOvertimeBadgeLabel(endOfRound, overtimeTurnsRemaining);
  const isFinalDrawTurn = endOfRound && overtimeTurnsRemaining <= 0;

  return (
    <section
      aria-label={`Painel de vida: ${seatTitle}`}
      className={`relative flex flex-1 min-h-0 w-full flex-col justify-between overflow-hidden select-none transition-shadow duration-300 ${
        rotated ? 'rotate-180' : 'rotate-0'
      } ${isActiveTurn ? 'ring-1 ring-inset ring-gold/45' : ''}`}
    >
      <ResilientHeroArt
        src={player.heroImageUrl}
        fallbacks={player.heroArtFallbacks}
        alt=""
        ariaHidden
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_25%] opacity-65 transition-opacity duration-500"
      />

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
        {LIFE_ZONES.map((zone) => (
          <button
            key={zone.delta}
            type="button"
            aria-label={`${zone.verb} vida de ${seatTitle} (toque ${zone.delta > 0 ? '+1' : '-1'}, segure ${zone.delta > 0 ? '+5' : '-5'})`}
            onPointerDown={() => startPress(zone.delta)}
            onPointerUp={() => endPress(zone.delta)}
            onPointerLeave={cancelPress}
            onPointerCancel={cancelPress}
            className={`flex h-full w-full items-center text-cashmere/60 transition-colors hover:text-cashmere touch-manipulation ${zone.cls}`}
          >
            <span className="flex h-12 w-10 items-center justify-center rounded-2xl border border-cashmere/10 bg-obsidian/35 font-display text-2xl font-medium backdrop-blur-xs">
              {zone.symbol}
            </span>
          </button>
        ))}
      </div>

      <PlayerPaneHeader
        seat={seat}
        seatTitle={seatTitle}
        heroSubtitle={heroSubtitle}
        roundTime={roundTime}
        turnTime={turnTime}
        turnNumber={turnNumber}
        isActiveTurn={isActiveTurn}
        isLowTime={isLowTime}
        isExpired={isExpired}
        isPaused={isTurnTimerPaused}
        overtimeLabel={overtimeLabel}
        showPitchTracker={showPitchTracker}
        resourcesOpen={resourcesOpen}
        floatingPitch={player.floatingPitch}
        actionPoints={player.actionPoints}
        onOpenSetup={onOpenSetup}
        onToggleResources={() => setResourcesOpen((prev) => !prev)}
      />

      <div className="pointer-events-none relative z-20 flex flex-1 flex-col items-center justify-center">
        <motion.span
          key={player.life}
          initial={{ scale: 1.09 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 460, damping: 26 }}
          className="font-display text-[clamp(4.2rem,17vw,6rem)] font-bold leading-none tracking-tight text-cashmere tabular-nums life-text-shadow"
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

      <div className="pointer-events-none relative z-20 flex min-h-12 items-center justify-center pb-2">
        {isActiveTurn && (
          <button
            type="button"
            onClick={() => {
              triggerHaptic(20);
              passTurn();
            }}
            className={`pointer-events-auto flex min-h-12 items-center gap-2 rounded-full border bg-obsidian/85 px-5 font-display text-xs font-semibold tracking-wide uppercase backdrop-blur-md shadow-tactile transition-transform hover:bg-elevated active:scale-95 touch-manipulation ${
              isFinalDrawTurn
                ? 'border-pitch-yellow/75 text-pitch-yellow'
                : 'border-gold/65 text-gold'
            }`}
          >
            <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isFinalDrawTurn ? 'Encerrar (Empate)' : 'Passar Turno'}</span>
          </button>
        )}
      </div>

      {showPitchTracker && (
        <FloatingResourcePill
          seat={seat}
          isOpen={resourcesOpen}
          onClose={() => setResourcesOpen(false)}
        />
      )}
    </section>
  );
}
