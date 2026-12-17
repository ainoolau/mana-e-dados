import { describe, expect, it } from 'vitest';
import {
  buildMatchJournalNotes,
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

  it('resolves journal outcome and builds clean post-match notes without turn tracking', () => {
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

    expect(
      buildMatchJournalNotes({
        finishReason: 'concede',
        winnerSeat: 'player',
        playerLife: 22,
        opponentLife: 8,
        opponentName: 'Beatriz',
        playerName: 'Você',
      }),
    ).toBe('Resultado: Vitória por rendição do oponente. Placar na mesa: Você 22 x 8 Beatriz.');
  });
});
