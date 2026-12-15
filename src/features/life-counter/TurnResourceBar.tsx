import { RotateCcw } from 'lucide-react';
import { useFabGameStore } from '../../stores/useFabGameStore';
import type { PitchValue, PlayerSeat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';

interface TurnResourceBarProps {
  seat: PlayerSeat;
}

interface PitchButtonConfig {
  pitch: PitchValue;
  label: string;
  ariaLabel: string;
  className: string;
}

const PITCH_BUTTONS: readonly PitchButtonConfig[] = [
  {
    pitch: 1,
    label: '+1',
    ariaLabel: 'Adicionar 1 recurso de pitch vermelho',
    className: 'bg-pitch-red text-obsidian',
  },
  {
    pitch: 2,
    label: '+2',
    ariaLabel: 'Adicionar 2 recursos de pitch amarelo',
    className: 'bg-pitch-yellow text-obsidian',
  },
  {
    pitch: 3,
    label: '+3',
    ariaLabel: 'Adicionar 3 recursos de pitch azul',
    className: 'bg-pitch-blue text-cashmere',
  },
];

const CONTROL_BTN_CLASS =
  'flex min-h-12 min-w-12 items-center justify-center rounded-md border border-cashmere/15 bg-elevated text-sm font-semibold text-cashmere shadow-tactile transition-transform duration-100 active:scale-95 touch-manipulation';

/**
 * Compact turn resource controls for Floating Pitch, Action Points, and Turn Damage.
 */
export function TurnResourceBar({ seat }: TurnResourceBarProps) {
  const floatingPitch = useFabGameStore((state) => state.players[seat].floatingPitch);
  const actionPoints = useFabGameStore((state) => state.players[seat].actionPoints);
  const turnDamage = useFabGameStore((state) => state.players[seat].turnDamage);
  const addPitchByColor = useFabGameStore((state) => state.addPitchByColor);
  const adjustFloatingPitch = useFabGameStore((state) => state.adjustFloatingPitch);
  const adjustActionPoints = useFabGameStore((state) => state.adjustActionPoints);
  const adjustTurnDamage = useFabGameStore((state) => state.adjustTurnDamage);
  const resetTurn = useFabGameStore((state) => state.resetTurn);

  const handleAddPitch = (pitch: PitchValue) => {
    addPitchByColor(seat, pitch);
    triggerHaptic(15);
  };

  const handleSpendPitch = () => {
    adjustFloatingPitch(seat, -1);
    triggerHaptic(15);
  };

  const handleAdjustAp = (delta: number) => {
    adjustActionPoints(seat, delta);
    triggerHaptic(15);
  };

  const handleAdjustDamage = (delta: number) => {
    adjustTurnDamage(seat, delta);
    triggerHaptic(15);
  };

  const handleResetTurn = () => {
    resetTurn(seat);
    triggerHaptic(15);
  };

  return (
    <div className="w-full rounded-lg border border-cashmere/10 bg-slate/90 p-1.5 shadow-tactile">
      <div className="flex items-center gap-1">
        <div className="flex min-w-9 flex-col items-center justify-center px-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted leading-none">
            Pitch
          </span>
          <span
            aria-label={`Floating Pitch: ${floatingPitch}`}
            className="font-display text-lg font-bold leading-tight text-cashmere tabular-nums"
          >
            {floatingPitch}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSpendPitch}
          aria-label="Gastar 1 recurso de pitch"
          className="flex min-h-12 min-w-10 flex-1 items-center justify-center rounded-md border border-cashmere/15 bg-elevated text-sm font-semibold text-cashmere shadow-tactile transition-transform duration-100 active:scale-95 touch-manipulation"
        >
          -1
        </button>

        {PITCH_BUTTONS.map((btn) => (
          <button
            key={btn.pitch}
            type="button"
            onClick={() => handleAddPitch(btn.pitch)}
            aria-label={btn.ariaLabel}
            className={`flex min-h-12 min-w-10 flex-1 items-center justify-center rounded-md text-base font-bold shadow-tactile transition-transform duration-100 active:scale-95 touch-manipulation ${btn.className}`}
          >
            {btn.label}
          </button>
        ))}

        <button
          type="button"
          onClick={handleResetTurn}
          aria-label="Resetar Turno"
          className="flex min-h-12 shrink-0 items-center justify-center gap-1 rounded-md border border-gold/35 bg-elevated px-2 text-xs font-medium text-cashmere shadow-tactile transition-transform duration-100 active:scale-95 touch-manipulation"
        >
          <RotateCcw className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          <span className="max-w-12 text-left leading-tight">Resetar Turno</span>
        </button>
      </div>

      <div className="mt-1 grid grid-cols-2 gap-1.5">
        <div className="flex items-center justify-between gap-1 rounded-md bg-obsidian/50 px-1.5 py-0.5">
          <div className="flex min-w-7 flex-col items-center">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted leading-none">
              AP
            </span>
            <span
              aria-label={`Action Points: ${actionPoints}`}
              className="font-display text-lg font-bold leading-tight text-gold tabular-nums"
            >
              {actionPoints}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleAdjustAp(-1)}
              aria-label="Diminuir 1 ponto de ação"
              className={CONTROL_BTN_CLASS}
            >
              -1
            </button>
            <button
              type="button"
              onClick={() => handleAdjustAp(1)}
              aria-label="Adicionar 1 ponto de ação"
              className={CONTROL_BTN_CLASS}
            >
              +1
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1 rounded-md bg-obsidian/50 px-1.5 py-0.5">
          <div className="flex min-w-8 flex-col items-center">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted leading-none">
              Dano
            </span>
            <span
              aria-label={`Dano do turno: ${turnDamage}`}
              className="font-display text-lg font-bold leading-tight text-pitch-red tabular-nums"
            >
              {turnDamage}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleAdjustDamage(-1)}
              aria-label="Diminuir 1 de dano do turno"
              className={CONTROL_BTN_CLASS}
            >
              -1
            </button>
            <button
              type="button"
              onClick={() => handleAdjustDamage(1)}
              aria-label="Adicionar 1 de dano do turno"
              className={CONTROL_BTN_CLASS}
            >
              +1
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
