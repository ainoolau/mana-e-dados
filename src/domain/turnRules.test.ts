import { describe, expect, it } from 'vitest';
import type { TurnLogEntry } from '../types/fab';
import {
  buildTurnHistorySummary,
  formatTurnDuration,
  getOppositeSeat,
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
});
