import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { DiceRollRecord, RollMode } from '../../types/dice';

interface DiceHistoryListProps {
  history: DiceRollRecord[];
  onClearHistory: () => void;
}

const MODE_LABELS: Record<RollMode, string> = {
  normal: 'Normal',
  advantage: 'Vantagem',
  disadvantage: 'Desvantagem',
};

function formatRollTime(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return '--:--';
  }
  return parsed.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Displays up to 20 recent dice rolls with rolled values, mode, time, and confirmed clear.
 */
export function DiceHistoryList({ history, onClearHistory }: DiceHistoryListProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <section
      aria-label="Histórico de Rolagens"
      className="flex flex-col gap-3 rounded-xl border border-cashmere/10 bg-slate p-4 shadow-tactile"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight text-cashmere">
            Histórico ({history.length}/20)
          </h2>
          <p className="text-xs text-muted">Últimas 20 rolagens registradas localmente.</p>
        </div>

        {history.length > 0 && !confirmClear && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-cashmere/15 bg-elevated px-3 text-xs font-medium text-cashmere transition-colors duration-100 hover:border-pitch-red/45 touch-manipulation"
          >
            <Trash2 className="h-4 w-4 text-pitch-red" aria-hidden="true" />
            <span>Limpar Histórico</span>
          </button>
        )}
      </div>

      {confirmClear && history.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-pitch-red/45 bg-obsidian p-3">
          <span className="text-xs font-medium text-cashmere">
            Apagar todo o histórico de rolagens?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="min-h-12 rounded-lg border border-cashmere/15 bg-elevated px-3 text-xs font-medium text-cashmere touch-manipulation"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                onClearHistory();
                setConfirmClear(false);
              }}
              className="min-h-12 rounded-lg bg-pitch-red px-3 text-xs font-semibold text-cashmere touch-manipulation"
            >
              Confirmar
            </button>
          </div>
        </div>
      )}

      {history.length === 0 ? (
        <p className="rounded-lg border border-cashmere/10 bg-obsidian px-4 py-5 text-center text-sm text-muted">
          Nenhuma rolagem registrada ainda. Escolha um dado acima e toque em Rolar.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {history.map((record) => {
            const accentClass = record.isNatural20
              ? 'border-gold/50 bg-gold/10'
              : record.isNatural1
                ? 'border-pitch-red/50 bg-pitch-red/10'
                : 'border-cashmere/10 bg-obsidian';

            return (
              <li
                key={record.id}
                className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 ${accentClass}`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-semibold uppercase text-cashmere">
                      {record.die}
                    </span>
                    <span className="text-xs text-muted">{MODE_LABELS[record.mode]}</span>
                    {record.isNatural20 && (
                      <span className="rounded border border-gold/45 bg-gold/20 px-1.5 py-0.5 text-xs font-semibold text-gold">
                        20 Nat
                      </span>
                    )}
                    {record.isNatural1 && (
                      <span className="rounded border border-pitch-red/45 bg-pitch-red/20 px-1.5 py-0.5 text-xs font-semibold text-cashmere">
                        1 Nat
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted tabular-nums">
                    Dados: [{record.rolls.join(', ')}] · {formatRollTime(record.timestamp)}
                  </p>
                </div>

                <span
                  className={`shrink-0 font-display text-2xl font-bold leading-none tabular-nums ${
                    record.isNatural20
                      ? 'text-gold'
                      : record.isNatural1
                        ? 'text-pitch-red'
                        : 'text-cashmere'
                  }`}
                >
                  {record.result}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
