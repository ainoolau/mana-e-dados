import type { LifeHistoryEntry } from '../../types/fab';
import { formatLifeDelta } from './lifeCounterHelpers';

interface LifeHistoryListProps {
  entries: LifeHistoryEntry[];
  playerStartingLife: number;
  opponentStartingLife: number;
}

/**
 * Scrollable chronological life log grouped visually with turn indicators (T1, T2, ...).
 */
export function LifeHistoryList({
  entries,
  playerStartingLife,
  opponentStartingLife,
}: LifeHistoryListProps) {
  return (
    <div className="mt-3 flex-1 overflow-y-auto rounded-2xl border border-cashmere/10 bg-obsidian/45 p-3">
      <div className="grid grid-cols-[2.75rem_1fr_1fr] border-b border-cashmere/10 pb-2 text-center font-display text-xs font-semibold text-muted tabular-nums">
        <span>Turno</span>
        <span>Inicial: {playerStartingLife}</span>
        <span>Inicial: {opponentStartingLife}</span>
      </div>

      {entries.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">
          As alterações de vida aparecerão aqui automaticamente.
        </p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {entries.map((entry) => {
            const deltaLabel = formatLifeDelta(entry.delta);
            const deltaColor =
              entry.delta > 0 ? 'text-heal-teal' : 'text-pitch-red';
            const entryTurn =
              typeof entry.turnNumber === 'number' ? entry.turnNumber : 1;

            return (
              <li
                key={entry.id}
                className="grid grid-cols-[2.75rem_1fr_1fr] items-center rounded-xl bg-slate/65 px-2.5 py-2 text-center font-display text-sm tabular-nums"
              >
                <span className="inline-flex items-center justify-center rounded-md border border-gold/25 bg-obsidian/60 px-1.5 py-0.5 text-[11px] font-semibold text-gold">
                  T{entryTurn}
                </span>
                <div className="flex items-center justify-center gap-1.5">
                  <span className="font-bold text-cashmere">{entry.playerLife}</span>
                  {entry.seat === 'player' && deltaLabel && (
                    <span className={`text-xs font-semibold ${deltaColor}`}>
                      ({deltaLabel})
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-center gap-1.5">
                  <span className="font-bold text-cashmere">{entry.opponentLife}</span>
                  {entry.seat === 'opponent' && deltaLabel && (
                    <span className={`text-xs font-semibold ${deltaColor}`}>
                      ({deltaLabel})
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
