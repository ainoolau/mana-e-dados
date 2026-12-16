import { Dices } from 'lucide-react';
import { motion } from 'motion/react';
import { DIE_TYPES } from '../../domain/diceEngine';
import { useDiceStore } from '../../stores/useDiceStore';
import type { RollMode } from '../../types/dice';
import { triggerHaptic } from '../../utils/haptics';
import { DiceHistoryList } from './DiceHistoryList';

const ROLL_MODE_OPTIONS: { value: RollMode; label: string; hint: string }[] = [
  { value: 'normal', label: 'Normal', hint: '1d20' },
  { value: 'advantage', label: 'Vantagem', hint: '2d20 maior' },
  { value: 'disadvantage', label: 'Desvantagem', hint: '2d20 menor' },
];

/**
 * Polyhedral RPG dice roller (d4 to d100) with d20 advantage/disadvantage and roll history.
 */
export function DiceRoller() {
  const selectedDie = useDiceStore((state) => state.selectedDie);
  const rollMode = useDiceStore((state) => state.rollMode);
  const history = useDiceStore((state) => state.history);
  const selectDie = useDiceStore((state) => state.selectDie);
  const setRollMode = useDiceStore((state) => state.setRollMode);
  const rollSelectedDie = useDiceStore((state) => state.rollSelectedDie);
  const clearHistory = useDiceStore((state) => state.clearHistory);

  const latestRoll = history[0] ?? null;
  const isD20Selected = selectedDie === 'd20';

  const handleRoll = () => {
    triggerHaptic(15);
    rollSelectedDie();
  };

  const displayCardClass = latestRoll?.isNatural20
    ? 'border-gold bg-gold/10'
    : latestRoll?.isNatural1
      ? 'border-pitch-red bg-pitch-red/10'
      : 'border-cashmere/10 bg-slate';

  return (
    <section
      aria-label="Rolador de Dados RPG"
      className="mx-auto flex w-full max-w-2xl flex-col gap-4 pb-6"
    >
      <div>
        <h1 className="font-display text-xl font-semibold tracking-tight text-cashmere">
          Dados de RPG
        </h1>
        <p className="text-xs text-muted">
          d4 a d100 com Vantagem, Desvantagem e destaque crítico.
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {DIE_TYPES.map((die) => {
          const isSelected = selectedDie === die;
          return (
            <button
              key={die}
              type="button"
              aria-pressed={isSelected}
              onClick={() => selectDie(die)}
              className={`min-h-12 min-w-12 rounded-lg border font-display text-sm font-semibold uppercase tracking-tight shadow-tactile transition-transform duration-100 active:scale-95 touch-manipulation ${
                isSelected
                  ? 'border-gold bg-pitch-blue/25 text-gold'
                  : 'border-cashmere/15 bg-elevated text-cashmere hover:border-gold/45'
              }`}
            >
              {die}
            </button>
          );
        })}
      </div>

      {isD20Selected && (
        <div
          role="group"
          aria-label="Modo de rolagem do d20"
          className="grid grid-cols-3 gap-2"
        >
          {ROLL_MODE_OPTIONS.map((option) => {
            const isSelected = rollMode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setRollMode(option.value)}
                className={`flex min-h-12 flex-col items-center justify-center rounded-lg border px-2 py-1.5 transition-colors duration-100 active:scale-95 touch-manipulation ${
                  isSelected
                    ? 'border-gold bg-elevated text-gold'
                    : 'border-cashmere/10 bg-slate text-muted hover:text-cashmere'
                }`}
              >
                <span className="text-xs font-semibold">{option.label}</span>
                <span className="text-[11px] opacity-80">{option.hint}</span>
              </button>
            );
          })}
        </div>
      )}

      <div
        aria-live="polite"
        className={`flex flex-col items-center justify-center gap-2 rounded-xl border p-6 text-center shadow-tactile ${displayCardClass}`}
      >
        <span className="text-xs font-medium uppercase tracking-wide text-muted">
          {latestRoll ? `Última rolagem (${latestRoll.die.toUpperCase()})` : `Selecionado: ${selectedDie.toUpperCase()}`}
        </span>

        <motion.div
          key={latestRoll?.id ?? 'idle'}
          initial={latestRoll ? { scale: 0.78, rotate: -6, opacity: 0.4 } : false}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 480, damping: 24 }}
          className={`font-display text-6xl font-bold leading-none tabular-nums ${
            latestRoll?.isNatural20
              ? 'text-gold'
              : latestRoll?.isNatural1
                ? 'text-pitch-red'
                : 'text-cashmere'
          }`}
        >
          {latestRoll ? latestRoll.result : '—'}
        </motion.div>

        {latestRoll?.isNatural20 && (
          <p className="rounded-md border border-gold/45 bg-gold/20 px-3 py-1 text-xs font-semibold text-gold">
            Acerto Crítico (20 Natural)
          </p>
        )}

        {latestRoll?.isNatural1 && (
          <p className="rounded-md border border-pitch-red/45 bg-pitch-red/20 px-3 py-1 text-xs font-semibold text-cashmere">
            Falha Crítica (1 Natural)
          </p>
        )}

        {latestRoll && latestRoll.rolls.length === 2 && (
          <p className="text-xs text-muted tabular-nums">
            Dados rolados (2d20):{' '}
            <span className="font-semibold text-cashmere">{latestRoll.rolls[0]}</span> e{' '}
            <span className="font-semibold text-cashmere">{latestRoll.rolls[1]}</span>
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={handleRoll}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-thyme px-6 py-3 font-display text-base font-semibold text-cashmere shadow-tactile transition-transform duration-100 hover:bg-thyme-hover active:scale-95 touch-manipulation"
      >
        <Dices className="h-5 w-5" aria-hidden="true" />
        <span>
          Rolar {selectedDie.toUpperCase()}
          {isD20Selected && rollMode === 'advantage'
            ? ' (Vantagem)'
            : isD20Selected && rollMode === 'disadvantage'
              ? ' (Desvantagem)'
              : ''}
        </span>
      </button>

      <DiceHistoryList history={history} onClearHistory={clearHistory} />
    </section>
  );
}
