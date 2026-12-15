import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useFabGameStore } from '../../stores/useFabGameStore';
import type { FabFormat, PlayerSeat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import {
  LIFE_PRESET_OPTIONS,
  type PresetOption,
  parsePositiveInt,
} from './lifeCounterHelpers';

interface LifeSetupModalProps {
  onClose: () => void;
}

/**
 * Accessible modal for match format presets, custom starting life, and per-seat adjustments.
 */
export function LifeSetupModal({ onClose }: LifeSetupModalProps) {
  const currentFormat = useFabGameStore((state) => state.format);
  const currentCustomLife = useFabGameStore((state) => state.customStartingLife);
  const opponentStarting = useFabGameStore((state) => state.players.opponent.startingLife);
  const playerStarting = useFabGameStore((state) => state.players.player.startingLife);
  const resetMatch = useFabGameStore((state) => state.resetMatch);
  const setPlayerStartingLife = useFabGameStore((state) => state.setPlayerStartingLife);

  const [selectedFormat, setSelectedFormat] = useState<FabFormat>(currentFormat);
  const [customLifeInput, setCustomLifeInput] = useState<string>(String(currentCustomLife));
  const [seatInputs, setSeatInputs] = useState<Record<PlayerSeat, string>>({
    opponent: String(opponentStarting),
    player: String(playerStarting),
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSelectPreset = (preset: PresetOption) => {
    triggerHaptic(15);
    setSelectedFormat(preset.format);
    setCustomLifeInput(String(preset.life));
  };

  const handleConfirmReset = () => {
    resetMatch(selectedFormat, parsePositiveInt(customLifeInput, 40));
    triggerHaptic(15);
    onClose();
  };

  const handleApplyIndividual = () => {
    setPlayerStartingLife('opponent', parsePositiveInt(seatInputs.opponent, opponentStarting));
    setPlayerStartingLife('player', parsePositiveInt(seatInputs.player, playerStarting));
    triggerHaptic(15);
    onClose();
  };

  const updateSeatValue = (seat: PlayerSeat, deltaOrRaw: number | string) => {
    setSeatInputs((prev) => {
      if (typeof deltaOrRaw === 'string') return { ...prev, [seat]: deltaOrRaw };
      const next = Math.max(1, parsePositiveInt(prev[seat], 40) + deltaOrRaw);
      return { ...prev, [seat]: String(next) };
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="life-setup-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-3"
    >
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-xl border border-gold/45 bg-elevated p-4 shadow-tactile">
        <div className="flex items-center justify-between gap-2">
          <h2 id="life-setup-title" className="font-display text-lg font-semibold text-cashmere">
            Configurar Partida
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configuração"
            className="flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-cashmere/15 bg-slate text-cashmere touch-manipulation"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Formato / Vida Inicial
          </p>
          <div className="grid grid-cols-2 gap-2">
            {LIFE_PRESET_OPTIONS.map((preset) => {
              const isSelected =
                selectedFormat === preset.format &&
                parsePositiveInt(customLifeInput, 0) === preset.life;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`min-h-12 rounded-lg border px-3 text-sm font-semibold shadow-tactile transition-colors duration-100 touch-manipulation ${
                    isSelected
                      ? 'border-gold bg-thyme text-cashmere'
                      : 'border-cashmere/15 bg-slate text-cashmere'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <label className="block">
            <span className="text-xs font-medium text-muted">Vida customizada (ambos)</span>
            <input
              type="number"
              min={1}
              inputMode="numeric"
              value={customLifeInput}
              onChange={(e) => {
                setSelectedFormat('custom');
                setCustomLifeInput(e.target.value);
              }}
              className="mt-1 min-h-12 w-full rounded-lg border border-cashmere/20 bg-obsidian px-3 font-display text-base font-bold text-cashmere tabular-nums"
            />
          </label>

          <button
            type="button"
            onClick={handleConfirmReset}
            className="min-h-12 w-full rounded-lg bg-thyme px-4 text-sm font-semibold text-cashmere shadow-tactile transition-colors duration-100 hover:bg-thyme-hover active:scale-95 touch-manipulation"
          >
            Nova Partida / Resetar Vidas
          </button>

          <div className="space-y-2 border-t border-cashmere/10 pt-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Ajuste Individual (ex.: 30 vs 40)
            </p>
            {(['opponent', 'player'] as const).map((seat) => {
              const seatLabel = seat === 'opponent' ? 'Oponente' : 'Você';
              return (
                <div key={seat} className="flex items-center justify-between gap-2">
                  <span className="w-20 text-sm font-medium text-cashmere">{seatLabel}</span>
                  <div className="flex flex-1 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateSeatValue(seat, -1)}
                      aria-label={`Diminuir vida inicial de ${seatLabel}`}
                      className="min-h-12 min-w-12 rounded-lg border border-cashmere/15 bg-slate font-display text-sm font-bold text-cashmere touch-manipulation"
                    >
                      -1
                    </button>
                    <input
                      type="number"
                      min={1}
                      inputMode="numeric"
                      aria-label={`Vida inicial de ${seatLabel}`}
                      value={seatInputs[seat]}
                      onChange={(e) => updateSeatValue(seat, e.target.value)}
                      className="min-h-12 min-w-0 flex-1 rounded-lg border border-cashmere/20 bg-obsidian px-2 text-center font-display text-base font-bold text-cashmere tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => updateSeatValue(seat, 1)}
                      aria-label={`Aumentar vida inicial de ${seatLabel}`}
                      className="min-h-12 min-w-12 rounded-lg border border-cashmere/15 bg-slate font-display text-sm font-bold text-cashmere touch-manipulation"
                    >
                      +1
                    </button>
                  </div>
                </div>
              );
            })}
            <button
              type="button"
              onClick={handleApplyIndividual}
              className="mt-1 min-h-12 w-full rounded-lg border border-gold/40 bg-slate px-4 text-sm font-semibold text-gold shadow-tactile transition-transform duration-100 active:scale-95 touch-manipulation"
            >
              Aplicar Vidas Individuais
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
