import type { MatchFinishReason, PlayerSeat } from '../types/fab';

/**
 * Returns the opposing tabletop seat for 1v1 Flesh and Blood matches.
 */
export function getOppositeSeat(seat: PlayerSeat): PlayerSeat {
  return seat === 'player' ? 'opponent' : 'player';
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
      return 'Tempo esgotado';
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
 * Builds pre-filled PT-BR post-match journal notes with finish reason and final score.
 */
export function buildMatchJournalNotes(params: {
  finishReason: MatchFinishReason | null;
  winnerSeat: PlayerSeat | null;
  playerLife: number;
  opponentLife: number;
  opponentName: string;
  playerName?: string;
}): string {
  const reasonLabel =
    params.finishReason === 'concede'
      ? params.winnerSeat === 'player'
        ? 'Vitória por rendição do oponente'
        : 'Derrota por rendição'
      : getMatchFinishReasonLabel(params.finishReason);
  const playerLabel = params.playerName?.trim() || 'Illy';
  const opponentLabel = params.opponentName.trim() || 'Oponente';
  const reasonPrefix = reasonLabel ? `Resultado: ${reasonLabel}. ` : '';
  return `${reasonPrefix}Placar na mesa: ${playerLabel} ${params.playerLife} x ${params.opponentLife} ${opponentLabel}.`;
}
