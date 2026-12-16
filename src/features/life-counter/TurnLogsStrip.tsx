import { Clock } from 'lucide-react';
import { formatTurnDuration } from '../../domain/turnRules';
import { useBrandIdentity } from '../../hooks/useBrandIdentity';
import type { PlayerSeat, TurnLogEntry } from '../../types/fab';

interface TurnLogsStripProps {
  turnLogs: TurnLogEntry[];
  currentTurn: number;
  activeSeat: PlayerSeat;
  opponentName: string;
}

/**
 * Compact horizontal strip showing turn-by-turn durations and active turn indicator.
 */
export function TurnLogsStrip({
  turnLogs,
  currentTurn,
  activeSeat,
  opponentName,
}: TurnLogsStripProps) {
  const brand = useBrandIdentity();
  const opponentLabel = opponentName.trim() || 'Oponente';
  const getSeatLabel = (seat: PlayerSeat) =>
    seat === 'player' ? brand.playerSeatName : opponentLabel;

  return (
    <div className="mt-3 rounded-2xl border border-cashmere/10 bg-obsidian/55 px-3 py-2">
      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-muted uppercase">
        <Clock className="h-3 w-3 text-gold" aria-hidden="true" />
        <span>Turnos e Duração</span>
      </div>
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {turnLogs.map((log) => (
          <span
            key={`${log.turnNumber}-${log.endedAt}`}
            className="shrink-0 rounded-full border border-cashmere/15 bg-slate/80 px-2.5 py-1 font-display text-[11px] font-medium text-cashmere/90 tabular-nums"
          >
            T{log.turnNumber} · {getSeatLabel(log.seat)} ·{' '}
            {formatTurnDuration(log.durationSeconds)}
          </span>
        ))}
        <span className="shrink-0 rounded-full border border-gold/50 bg-elevated px-2.5 py-1 font-display text-[11px] font-semibold text-gold tabular-nums">
          T{currentTurn} · {getSeatLabel(activeSeat)} · atual
        </span>
      </div>
    </div>
  );
}
