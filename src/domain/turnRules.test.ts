import { describe, expect, it } from 'vitest';
import type { TurnLogEntry } from '../types/fab';
import {
  advanceOvertimeState,
  buildMatchJournalNotes,
  buildTurnHistorySummary,
  computeAccumulatedTurnSeconds,
  formatTurnDuration,
  getMatchFinishReasonLabel,
  getOppositeSeat,
  getOvertimeBadgeLabel,
  resolveMatchOutcome,
  resolveStartingSeat,
} from './turnRules';

describe('turnRules', () => {
  it('returns the opposite seat for both player and opponent', () => {
    expect(getOppositeSeat('player')).toBe('opponent');
    expect(getOppositeSeat('opponent')).toBe('player');
  });

  it('resolves starting seat based on FaB first/second choice', () => {
    expect(resolveStartingSeat('player', 'first')).toBe('player');
    expect(resolveStartingSeat('player', 'second')).toBe('opponent');
    expect(resolveStartingSeat('opponent', 'first')).toBe('opponent');
    expect(resolveStartingSeat('opponent', 'second')).toBe('player');
  });

  it('formats turn duration in M:SS with safe clamping', () => {
    expect(formatTurnDuration(0)).toBe('0:00');
    expect(formatTurnDuration(42)).toBe('0:42');
    expect(formatTurnDuration(75)).toBe('1:15');
    expect(formatTurnDuration(605)).toBe('10:05');
    expect(formatTurnDuration(-12)).toBe('0:00');
    expect(formatTurnDuration(Number.NaN)).toBe('0:00');
  });

  it('builds a concise turn summary when no turns have finished yet', () => {
    expect(buildTurnHistorySummary([], 1, 'opponent')).toBe(
      'Turno atual: T1 (Oponente).',
    );
    expect(
      buildTurnHistorySummary([], 1, 'player', { player: 'Você', opponent: 'Lucas' }),
    ).toBe('Turno atual: T1 (Você).');
  });

  it('builds a turn summary with total turns and average duration', () => {
    const logs: TurnLogEntry[] = [
      {
        turnNumber: 1,
        seat: 'player',
        durationSeconds: 30,
        endedAt: '2026-12-16T00:00:30.000Z',
      },
      {
        turnNumber: 2,
        seat: 'opponent',
        durationSeconds: 60,
        endedAt: '2026-12-16T00:01:30.000Z',
      },
    ];

    expect(
      buildTurnHistorySummary(logs, 3, 'player', {
        player: 'Illy',
        opponent: 'Lucas',
      }),
    ).toBe('3 turnos (2 concluídos · média 0:45/turno) · Atual: T3 (Illy).');
  });

  it('keeps normal turns running when endOfRound is false', () => {
    expect(advanceOvertimeState(false, 1)).toEqual({
      shouldEndAsDraw: false,
      nextRemaining: 1,
    });
    expect(getOvertimeBadgeLabel(false, 1)).toBeNull();
  });

  it('enforces the FaB overtime sequence: current turn finishes, other player gets 1 final turn, then draw', () => {
    // Time expires during current player's turn (1 extra turn remains for the opponent)
    expect(getOvertimeBadgeLabel(true, 1)).toBe('Tempo esgotado · Penúltimo turno');

    // Current player passes turn -> transitions to opponent's final turn (0 remaining)
    const firstPass = advanceOvertimeState(true, 1);
    expect(firstPass).toEqual({
      shouldEndAsDraw: false,
      nextRemaining: 0,
    });
    expect(getOvertimeBadgeLabel(true, firstPass.nextRemaining)).toBe(
      'Turno final · Empate ao passar',
    );

    // Opponent plays 1 final turn and passes without anyone reaching 0 life -> time draw
    const secondPass = advanceOvertimeState(true, firstPass.nextRemaining);
    expect(secondPass).toEqual({
      shouldEndAsDraw: true,
      nextRemaining: 0,
    });
  });

  it('computes accumulated turn seconds across paused and active intervals safely', () => {
    expect(computeAccumulatedTurnSeconds(0, null, 2_000_000)).toBe(0);
    expect(computeAccumulatedTurnSeconds(15_400, null, 2_000_000)).toBe(15);
    expect(computeAccumulatedTurnSeconds(0, 1_000_000, 1_042_900)).toBe(42);
    expect(computeAccumulatedTurnSeconds(15_500, 2_000_000, 2_010_600)).toBe(26);
    expect(computeAccumulatedTurnSeconds(-5_000, 2_000_000, 1_990_000)).toBe(0);
    expect(computeAccumulatedTurnSeconds(Number.NaN, null, Number.NaN)).toBe(0);
  });

  it('maps match finish reasons to localized PT-BR labels', () => {
    expect(getMatchFinishReasonLabel('life-zero')).toBe('Vida zerada');
    expect(getMatchFinishReasonLabel('concede')).toBe('Por rendição');
    expect(getMatchFinishReasonLabel('time-draw')).toBe('Tempo esgotado (turnos finais)');
    expect(getMatchFinishReasonLabel('agreed-draw')).toBe('Empate acordado');
    expect(getMatchFinishReasonLabel(null)).toBeNull();
  });

  it('resolves journal outcome and builds notes with finish reason and turn summary', () => {
    expect(resolveMatchOutcome('player', 12, 18)).toBe('win');
    expect(resolveMatchOutcome('opponent', 15, 20)).toBe('loss');
    expect(resolveMatchOutcome(null, 10, 10)).toBe('practice');
    expect(resolveMatchOutcome(null, 5, 0)).toBe('win');

    expect(
      buildMatchJournalNotes({
        finishReason: 'time-draw',
        winnerSeat: null,
        playerLife: 14,
        opponentLife: 11,
        opponentName: 'Lucas',
        turnLogs: [],
        turnNumber: 8,
        activeSeat: 'opponent',
      }),
    ).toBe(
      'Resultado: Tempo esgotado (turnos finais). Placar na mesa: Illy 14 x 11 Lucas. Turno atual: T8 (Lucas).',
    );
  });
});
