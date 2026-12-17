import { describe, expect, it } from 'vitest';
import {
  formatTimerSeconds,
  getDefaultRoundSeconds,
} from './useRoundTimer';

describe('round timer helpers', () => {
  it('returns 35 minutes for Young and 55 minutes for Adult', () => {
    expect(getDefaultRoundSeconds('young')).toBe(2100);
    expect(getDefaultRoundSeconds('adult')).toBe(3300);
  });

  it('formats seconds as MM:SS safely', () => {
    expect(formatTimerSeconds(3300)).toBe('55:00');
    expect(formatTimerSeconds(2105)).toBe('35:05');
    expect(formatTimerSeconds(59)).toBe('00:59');
    expect(formatTimerSeconds(-5)).toBe('00:00');
  });
});
