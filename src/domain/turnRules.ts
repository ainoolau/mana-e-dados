import type { PlayerSeat, TurnLogEntry } from '../types/fab';

/**
 * Returns the opposing tabletop seat for 1v1 Flesh and Blood matches.
 */
export function getOppositeSeat(seat: PlayerSeat): PlayerSeat {
  return seat === 'player' ? 'opponent' : 'player';
}

/**
 * Resolves the Turn 1 starting seat according to official Flesh and Blood rules:
 * the winner of the roll/draw chooses to go first or second.
 */
export function resolveStartingSeat(
  winnerSeat: PlayerSeat,
  choice: 'first' | 'second',
): PlayerSeat {
  return choice === 'first' ? winnerSeat : getOppositeSeat(winnerSeat);
}

/**
 * Formats turn duration in seconds as M:SS (clamped >= 0).
 */
export function formatTurnDuration(seconds: number): string {
  const safeSeconds = Number.isFinite(seconds)
    ? Math.max(0, Math.floor(seconds))
    : 0;
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = safeSeconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

/**
 * Builds a concise Portuguese summary of match turns and average turn duration
 * for pre-filling the matchup journal entry.
 */
export function buildTurnHistorySummary(
  turnLogs: TurnLogEntry[],
  currentTurn: number,
  activeSeat: PlayerSeat,
  seatLabels?: Partial<Record<PlayerSeat, string>>,
): string {
  const safeTurn =
    Number.isFinite(currentTurn) && currentTurn >= 1
      ? Math.floor(currentTurn)
      : 1;
  const labels: Record<PlayerSeat, string> = {
    player: seatLabels?.player?.trim() || 'Illy',
    opponent: seatLabels?.opponent?.trim() || 'Oponente',
  };
  const activeLabel = labels[activeSeat];

  if (turnLogs.length === 0) {
    return `Turno atual: T${safeTurn} (${activeLabel}).`;
  }

  const totalDuration = turnLogs.reduce(
    (sum, entry) => sum + (Number.isFinite(entry.durationSeconds) ? Math.max(0, entry.durationSeconds) : 0),
    0,
  );
  const averageSeconds = Math.round(totalDuration / turnLogs.length);
  const totalTurnsCount = Math.max(safeTurn, turnLogs.length);

  return `${totalTurnsCount} turnos (${turnLogs.length} concluídos · média ${formatTurnDuration(averageSeconds)}/turno) · Atual: T${safeTurn} (${activeLabel}).`;
}
