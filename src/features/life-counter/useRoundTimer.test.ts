import { describe, expect, it } from 'vitest';
import {
  formatTimerSeconds,
  getDefaultRoundSeconds,
  getElapsedTurnSeconds,
} from './useRoundTimer';

describe('round timer helpers', () => {
  it('returns 30 minutes for Blitz and 50 minutes for CC', () => {
    expect(getDefaultRoundSeconds('blitz')).toBe(1800);
    expect(getDefaultRoundSeconds('cc')).toBe(3000);
    expect(getDefaultRoundSeconds('custom')).toBe(3000);
  });

  it('formats seconds as MM:SS safely', () => {
    expect(formatTimerSeconds(3000)).toBe('50:00');
    expect(formatTimerSeconds(1805)).toBe('30:05');
    expect(formatTimerSeconds(59)).toBe('00:59');
    expect(formatTimerSeconds(-5)).toBe('00:00');
  });

  it('computes elapsed turn seconds with safe clamping', () => {
    expect(getElapsedTurnSeconds(1_000_000, 1_042_900)).toBe(42);
    expect(getElapsedTurnSeconds(1_050_000, 1_040_000)).toBe(0);
    expect(getElapsedTurnSeconds(0, 1_040_000)).toBe(0);
    expect(getElapsedTurnSeconds(Number.NaN, 1_040_000)).toBe(0);
  });
});
