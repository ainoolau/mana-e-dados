import { describe, expect, it } from 'vitest';
import type { LifeHistoryEntry } from '../types/fab';
import {
  buildMatchJournalNotes,
  formatMatchDuration,
  getMatchFinishReasonLabel,
  getOppositeSeat,
  resolveMatchOutcome,
} from './turnRules';

describe('match summary helpers', () => {
  it('returns the opposite seat for both player and opponent', () => {
    expect(getOppositeSeat('player')).toBe('opponent');
    expect(getOppositeSeat('opponent')).toBe('player');
  });

  it('maps match finish reasons to localized PT-BR labels', () => {
    expect(getMatchFinishReasonLabel('life-zero')).toBe('Vida zerada');
    expect(getMatchFinishReasonLabel('concede')).toBe('Por rendição');
    expect(getMatchFinishReasonLabel('time-draw')).toBe('Tempo esgotado');
    expect(getMatchFinishReasonLabel('agreed-draw')).toBe('Empate acordado');
    expect(getMatchFinishReasonLabel(null)).toBeNull();
  });

  it('formats silent match duration safely in PT-BR', () => {
    expect(formatMatchDuration(null, 1_000_000)).toBeNull();
    expect(formatMatchDuration(1_000_000, 1_000_500)).toBeNull();
    expect(formatMatchDuration(1_000_000, 1_045_000)).toBe('45s');
    expect(formatMatchDuration(1_000_000, 1_000_000 + 14 * 60_000 + 5_000)).toBe('14m 05s');
  });

  it('resolves journal outcome and builds clean post-match notes with optional timeline', () => {
    expect(resolveMatchOutcome('player', 12, 18)).toBe('win');
    expect(resolveMatchOutcome('opponent', 15, 20)).toBe('loss');
    expect(resolveMatchOutcome(null, 10, 10)).toBe('practice');
    expect(resolveMatchOutcome(null, 5, 0)).toBe('win');

    expect(
      buildMatchJournalNotes({
        finishReason: 'agreed-draw',
        winnerSeat: null,
        playerLife: 14,
        opponentLife: 11,
        opponentName: 'Lucas',
      }),
    ).toBe('Resultado: Empate acordado. Placar na mesa: Illy 14 x 11 Lucas.');

    const matchStartedAt = Date.parse('2026-12-17T18:00:00.000Z');
    const matchEndedAt = Date.parse('2026-12-17T18:05:30.000Z');
    // Stored newest-first like useFabGameStore.lifeHistory
    const lifeHistory: LifeHistoryEntry[] = [
      {
        id: 'lh-3',
        timestamp: '2026-12-17T18:04:10.000Z',
        seat: 'opponent',
        delta: -6,
        opponentLife: 10,
        playerLife: 19,
      },
      {
        id: 'lh-2',
        timestamp: '2026-12-17T18:02:05.000Z',
        seat: 'player',
        delta: 2,
        opponentLife: 16,
        playerLife: 19,
      },
      {
        id: 'lh-1',
        timestamp: '2026-12-17T18:01:00.000Z',
        seat: 'player',
        delta: -3,
        opponentLife: 16,
        playerLife: 17,
      },
    ];

    const notes = buildMatchJournalNotes({
      finishReason: 'concede',
      winnerSeat: 'player',
      playerLife: 19,
      opponentLife: 10,
      opponentName: 'Beatriz',
      playerName: 'Você',
      lifeHistory,
      matchStartedAt,
      matchEndedAt,
    });

    expect(notes).toBe(
      [
        'Resultado: Vitória por rendição do oponente. Placar na mesa: Você 19 x 10 Beatriz. Duração: 5m 30s.',
        'Resumo de vida: Você -3 / +2 | Beatriz -6.',
        'Linha do tempo:',
        '- 01:00 Você -3 (17)',
        '- 02:05 Você +2 (19)',
        '- 04:10 Beatriz -6 (10)',
      ].join('\n'),
    );
  });
});
