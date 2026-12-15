import { describe, expect, it } from 'vitest';
import {
  formatLifeDelta,
  formatMatchBadgeLabel,
  getSeatDisplayName,
  parsePositiveInt,
  pickRandomWinnerId,
} from './lifeCounterHelpers';

describe('lifeCounterHelpers', () => {
  it('resolves localized seat display names and custom hero names', () => {
    expect(getSeatDisplayName('player')).toBe('Você');
    expect(getSeatDisplayName('opponent')).toBe('Oponente');
    expect(getSeatDisplayName('player', 'Player Hero')).toBe('Você');
    expect(getSeatDisplayName('opponent', 'Opponent Hero')).toBe('Oponente');
    expect(getSeatDisplayName('player', '  ')).toBe('Você');
    expect(getSeatDisplayName('player', 'Kayo')).toBe('Kayo');
    expect(getSeatDisplayName('opponent', 'Briar')).toBe('Briar');
  });

  it('formats positive and negative life deltas and hides zero', () => {
    expect(formatLifeDelta(5)).toBe('+5');
    expect(formatLifeDelta(1)).toBe('+1');
    expect(formatLifeDelta(-3)).toBe('-3');
    expect(formatLifeDelta(0)).toBe('');
  });

  it('formats match badge labels for cc, blitz, and custom', () => {
    expect(formatMatchBadgeLabel('cc', 40)).toBe('CC 40');
    expect(formatMatchBadgeLabel('blitz', 20)).toBe('Blitz 20');
    expect(formatMatchBadgeLabel('custom', 30)).toBe('Custom 30');
  });

  it('picks a random winner ID safely and fairly from active pointers', () => {
    expect(pickRandomWinnerId([])).toBeNull();
    expect(pickRandomWinnerId([10])).toBe(10);
    expect(pickRandomWinnerId([10, 20, 30], () => 0)).toBe(10);
    expect(pickRandomWinnerId([10, 20, 30], () => 0.5)).toBe(20);
    expect(pickRandomWinnerId([10, 20, 30], () => 0.999)).toBe(30);

    let firstWins = 0;
    const totalDraws = 2000;
    for (let i = 0; i < totalDraws; i += 1) {
      if (pickRandomWinnerId([1, 2]) === 1) {
        firstWins += 1;
      }
    }
    expect(firstWins).toBeGreaterThan(850);
    expect(firstWins).toBeLessThan(1150);
  });

  it('parses positive integers with fallback for invalid inputs', () => {
    expect(parsePositiveInt('35', 40)).toBe(35);
    expect(parsePositiveInt('1', 40)).toBe(1);
    expect(parsePositiveInt('0', 40)).toBe(40);
    expect(parsePositiveInt('-5', 20)).toBe(20);
    expect(parsePositiveInt('abc', 40)).toBe(40);
  });
});
