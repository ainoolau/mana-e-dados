import type { MatchFinishReason, PlayerSeat, TurnLogEntry } from '../types/fab';

export interface OvertimeAdvanceResult {
  shouldEndAsDraw: boolean;
  nextRemaining: number;
}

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

/**
 * Advances Flesh and Blood end-of-round overtime state when passing a turn.
 * Current player finishes their turn (remainingExtraTurns = 1 -> 0), then the
 * opponent plays 1 final turn; passing again with 0 remaining ends in a draw.
 */
export function advanceOvertimeState(
  endOfRound: boolean,
  remainingExtraTurns: number,
): OvertimeAdvanceResult {
  if (!endOfRound) {
    return {
      shouldEndAsDraw: false,
      nextRemaining: remainingExtraTurns,
    };
  }
  if (remainingExtraTurns > 0) {
    return {
      shouldEndAsDraw: false,
      nextRemaining: remainingExtraTurns - 1,
    };
  }
  return {
    shouldEndAsDraw: true,
    nextRemaining: 0,
  };
}

/**
 * Returns the localized overtime badge label for tabletop headers during end-of-round turns.
 */
export function getOvertimeBadgeLabel(
  endOfRound: boolean,
  remainingExtraTurns: number,
): string | null {
  if (!endOfRound) {
    return null;
  }
  return remainingExtraTurns >= 1
    ? 'Tempo esgotado · Penúltimo turno'
    : 'Turno final · Empate ao passar';
}

/**
 * Computes total elapsed turn seconds from accumulated paused ms plus active running ms.
 */
export function computeAccumulatedTurnSeconds(
  accumulatedMs: number,
  turnStartedAt: number | null,
  nowMs = Date.now(),
): number {
  const safeAccumulatedMs =
    Number.isFinite(accumulatedMs) && accumulatedMs > 0 ? accumulatedMs : 0;
  const effectiveNowMs = Number.isFinite(nowMs) ? nowMs : Date.now();
  const runningMs =
    turnStartedAt !== null && Number.isFinite(turnStartedAt)
      ? Math.max(0, effectiveNowMs - turnStartedAt)
      : 0;
  return Math.floor((safeAccumulatedMs + runningMs) / 1000);
}

/**
 * Returns a localized PT-BR subtitle describing how the match finished.
 */
export function getMatchFinishReasonLabel(
  reason: MatchFinishReason | null,
): string | null {
  switch (reason) {
    case 'life-zero':
      return 'Vida zerada';
    case 'concede':
      return 'Por rendição';
    case 'time-draw':
      return 'Tempo esgotado (turnos finais)';
    case 'agreed-draw':
      return 'Empate acordado';
    default:
      return null;
  }
}

/**
 * Resolves journal matchup outcome from match winner or final life totals.
 */
export function resolveMatchOutcome(
  winnerSeat: PlayerSeat | null,
  playerLife: number,
  opponentLife: number,
): 'win' | 'loss' | 'practice' {
  if (winnerSeat === 'player' || (winnerSeat === null && opponentLife === 0 && playerLife > 0)) {
    return 'win';
  }
  if (winnerSeat === 'opponent' || (winnerSeat === null && playerLife === 0 && opponentLife > 0)) {
    return 'loss';
  }
  return 'practice';
}

/**
 * Builds pre-filled PT-BR journal notes including match result reason, score, and turn summary.
 */
export function buildMatchJournalNotes(params: {
  finishReason: MatchFinishReason | null;
  winnerSeat: PlayerSeat | null;
  playerLife: number;
  opponentLife: number;
  opponentName: string;
  playerName?: string;
  turnLogs: TurnLogEntry[];
  turnNumber: number;
  activeSeat: PlayerSeat;
}): string {
  const reasonLabel =
    params.finishReason === 'concede'
      ? params.winnerSeat === 'player'
        ? 'Vitória por rendição do oponente'
        : 'Derrota por rendição'
      : getMatchFinishReasonLabel(params.finishReason);
  const playerLabel = params.playerName?.trim() || 'Illy';
  const opponentLabel = params.opponentName.trim() || 'Oponente';
  const turnSummary = buildTurnHistorySummary(
    params.turnLogs,
    params.turnNumber,
    params.activeSeat,
    { player: playerLabel, opponent: opponentLabel },
  );
  const reasonPrefix = reasonLabel ? `Resultado: ${reasonLabel}. ` : '';
  return `${reasonPrefix}Placar na mesa: ${playerLabel} ${params.playerLife} x ${params.opponentLife} ${opponentLabel}. ${turnSummary}`;
}
