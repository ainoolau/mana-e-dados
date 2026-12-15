import { RotateCcw, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useFabGameStore } from '../../stores/useFabGameStore';
import type { PitchValue, PlayerSeat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';

interface FloatingResourcePillProps {
  seat: PlayerSeat;
  isOpen: boolean;
  onClose: () => void;
}

const PITCH_BUTTONS: ReadonlyArray<{
  pitch: PitchValue;
  label: string;
  className: string;
}> = [
  { pitch: 1, label: '+1', className: 'bg-pitch-red/90 text-obsidian' },
  { pitch: 2, label: '+2', className: 'bg-pitch-yellow/90 text-obsidian' },
  { pitch: 3, label: '+3', className: 'bg-pitch-blue/90 text-obsidian' },
];

/**
 * Progressive-disclosure floating pill for optional Floating Pitch and Action Points tracking.
 */
export function FloatingResourcePill({
  seat,
  isOpen,
  onClose,
}: FloatingResourcePillProps) {
  const floatingPitch = useFabGameStore((state) => state.players[seat].floatingPitch);
  const actionPoints = useFabGameStore((state) => state.players[seat].actionPoints);
  const addPitchByColor = useFabGameStore((state) => state.addPitchByColor);
  const adjustFloatingPitch = useFabGameStore((state) => state.adjustFloatingPitch);
  const adjustActionPoints = useFabGameStore((state) => state.adjustActionPoints);
  const resetTurn = useFabGameStore((state) => state.resetTurn);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 460, damping: 30 }}
          onPointerDown={(event) => event.stopPropagation()}
          className="absolute inset-x-3 bottom-3 z-30 rounded-2xl border border-gold/35 bg-slate/95 p-2.5 backdrop-blur-md shadow-jewel"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <div className="flex flex-col items-center px-1">
                <span className="text-[10px] font-semibold tracking-wider text-muted uppercase">
                  Pitch
                </span>
                <span className="font-display text-lg font-bold leading-none text-cashmere tabular-nums">
                  {floatingPitch}
                </span>
              </div>

              <button
                type="button"
                aria-label="Gastar 1 recurso de Pitch"
                onClick={() => {
                  triggerHaptic(15);
                  adjustFloatingPitch(seat, -1);
                }}
                className="flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-cashmere/15 bg-elevated font-display text-sm font-bold text-cashmere active:scale-95 touch-manipulation"
              >
                -1
              </button>

              {PITCH_BUTTONS.map(({ pitch, label, className }) => (
                <button
                  key={pitch}
                  type="button"
                  aria-label={`Adicionar Pitch ${pitch}`}
                  onClick={() => {
                    triggerHaptic(15);
                    addPitchByColor(seat, pitch);
                  }}
                  className={`flex min-h-10 min-w-10 items-center justify-center rounded-xl font-display text-sm font-bold active:scale-95 touch-manipulation ${className}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <div className="flex flex-col items-center px-1">
                <span className="text-[10px] font-semibold tracking-wider text-muted uppercase">
                  AP
                </span>
                <span className="font-display text-lg font-bold leading-none text-gold tabular-nums">
                  {actionPoints}
                </span>
              </div>

              <button
                type="button"
                aria-label="Remover 1 ponto de acao"
                onClick={() => {
                  triggerHaptic(15);
                  adjustActionPoints(seat, -1);
                }}
                className="flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-cashmere/15 bg-elevated font-display text-sm font-bold text-cashmere active:scale-95 touch-manipulation"
              >
                -1
              </button>
              <button
                type="button"
                aria-label="Adicionar 1 ponto de acao"
                onClick={() => {
                  triggerHaptic(15);
                  adjustActionPoints(seat, 1);
                }}
                className="flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-cashmere/15 bg-elevated font-display text-sm font-bold text-cashmere active:scale-95 touch-manipulation"
              >
                +1
              </button>

              <button
                type="button"
                aria-label="Resetar recursos do turno"
                onClick={() => {
                  triggerHaptic(20);
                  resetTurn(seat);
                }}
                className="flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-gold/30 bg-elevated text-gold active:scale-95 touch-manipulation"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="Fechar painel de recursos"
                onClick={onClose}
                className="flex min-h-10 min-w-10 items-center justify-center rounded-xl bg-obsidian/70 text-muted hover:text-cashmere active:scale-95 touch-manipulation"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
