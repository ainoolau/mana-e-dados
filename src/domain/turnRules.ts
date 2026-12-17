import type { LifeHistoryEntry, MatchFinishReason, PlayerSeat } from '../types/fab';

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
 * Formats elapsed match duration between two timestamps in PT-BR (e.g., "14m 20s" or "45s").
 */
export function formatMatchDuration(
  startedAt: number | null | undefined,
  endedAt: number | null | undefined,
): string | null {
  if (
    typeof startedAt !== 'number' ||
    typeof endedAt !== 'number' ||
    !Number.isFinite(startedAt) ||
    !Number.isFinite(endedAt) ||
    startedAt <= 0 ||
    endedAt <= startedAt
  ) {
    return null;
  }

  const totalSeconds = Math.floor((endedAt - startedAt) / 1000);
  if (totalSeconds < 1) {
    return null;
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) {
    return `${seconds}s`;
  }
  return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}

function formatOffsetLabel(entryTimestamp: string, startedAt?: number | null): string | null {
  if (typeof startedAt !== 'number' || !Number.isFinite(startedAt) || startedAt <= 0) {
    return null;
  }
  const entryMs = Date.parse(entryTimestamp);
  if (!Number.isFinite(entryMs) || entryMs < startedAt) {
    return null;
  }
  const elapsedSec = Math.floor((entryMs - startedAt) / 1000);
  const mins = Math.floor(elapsedSec / 60);
  const secs = elapsedSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function buildLifeTimelineBlock(
  lifeHistory: readonly LifeHistoryEntry[],
  playerLabel: string,
  opponentLabel: string,
  matchStartedAt?: number | null,
): string {
  if (lifeHistory.length === 0) {
    return '';
  }

  const chronological = [...lifeHistory].reverse();
  let playerDmg = 0;
  let playerHeal = 0;
  let opponentDmg = 0;
  let opponentHeal = 0;

  const lines = chronological.map((entry) => {
    if (entry.seat === 'player') {
      if (entry.delta < 0) playerDmg += Math.abs(entry.delta);
      else playerHeal += entry.delta;
    } else {
      if (entry.delta < 0) opponentDmg += Math.abs(entry.delta);
      else opponentHeal += entry.delta;
    }

    const seatLabel = entry.seat === 'player' ? playerLabel : opponentLabel;
    const signDelta = entry.delta > 0 ? `+${entry.delta}` : `${entry.delta}`;
    const resultingLife = entry.seat === 'player' ? entry.playerLife : entry.opponentLife;
    const offset = formatOffsetLabel(entry.timestamp, matchStartedAt);
    const prefix = offset ? `${offset} ` : '';
    return `- ${prefix}${seatLabel} ${signDelta} (${resultingLife})`;
  });

  const formatSeatTotals = (label: string, dmg: number, heal: number) => {
    const parts: string[] = [];
    if (dmg > 0) parts.push(`-${dmg}`);
    if (heal > 0) parts.push(`+${heal}`);
    return `${label} ${parts.length > 0 ? parts.join(' / ') : '0'}`;
  };

  const totalsLine = `Resumo de vida: ${formatSeatTotals(playerLabel, playerDmg, playerHeal)} | ${formatSeatTotals(opponentLabel, opponentDmg, opponentHeal)}.`;
  return `\n${totalsLine}\nLinha do tempo:\n${lines.join('\n')}`;
}

/**
 * Builds pre-filled PT-BR post-match journal notes with finish reason, score,
 * silent match duration, and chronological life timeline.
 */
export function buildMatchJournalNotes(params: {
  finishReason: MatchFinishReason | null;
  winnerSeat: PlayerSeat | null;
  playerLife: number;
  opponentLife: number;
  opponentName: string;
  playerName?: string;
  lifeHistory?: readonly LifeHistoryEntry[];
  matchStartedAt?: number | null;
  matchEndedAt?: number | null;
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
  const durationLabel = formatMatchDuration(params.matchStartedAt, params.matchEndedAt);
  const durationSuffix = durationLabel ? ` Duração: ${durationLabel}.` : '';
  const header = `${reasonPrefix}Placar na mesa: ${playerLabel} ${params.playerLife} x ${params.opponentLife} ${opponentLabel}.${durationSuffix}`;
  const timelineBlock = params.lifeHistory
    ? buildLifeTimelineBlock(params.lifeHistory, playerLabel, opponentLabel, params.matchStartedAt)
    : '';
  return `${header}${timelineBlock}`;
}
