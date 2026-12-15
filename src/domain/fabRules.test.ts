import { describe, it, expect } from 'vitest';
import {
  getStartingLifeForFormat,
  createInitialPlayerState,
  applyLifeDelta,
  getPitchResourceValue,
  applyFloatingPitchDelta,
  applyActionPointsDelta,
  applyTurnDamageDelta,
  createResetTurnState,
} from './fabRules';

describe('fabRules domain', () => {
  it('gets starting life correctly for formats', () => {
    expect(getStartingLifeForFormat('cc')).toBe(40);
    expect(getStartingLifeForFormat('blitz')).toBe(20);
    expect(getStartingLifeForFormat('custom', 30)).toBe(30);
    expect(getStartingLifeForFormat('custom', 15)).toBe(15);
    expect(getStartingLifeForFormat('custom', -5)).toBe(40);
    expect(getStartingLifeForFormat('custom', NaN)).toBe(40);
  });

  it('creates initial player state', () => {
    const state = createInitialPlayerState(30, 'Bravo');
    expect(state).toEqual({
      life: 30,
      startingLife: 30,
      floatingPitch: 0,
      actionPoints: 1,
      turnDamage: 0,
      heroName: 'Bravo',
    });

    const fallbackState = createInitialPlayerState(0);
    expect(fallbackState.life).toBe(40);
    expect(fallbackState.startingLife).toBe(40);
  });

  it('clamps life delta to >= 0', () => {
    expect(applyLifeDelta(40, -5)).toBe(35);
    expect(applyLifeDelta(5, -10)).toBe(0);
    expect(applyLifeDelta(10, 5)).toBe(15);
  });

  it('returns correct pitch resource values', () => {
    expect(getPitchResourceValue(1)).toBe(1);
    expect(getPitchResourceValue(2)).toBe(2);
    expect(getPitchResourceValue(3)).toBe(3);
  });

  it('clamps floating pitch, action points, and turn damage to >= 0', () => {
    expect(applyFloatingPitchDelta(2, -3)).toBe(0);
    expect(applyFloatingPitchDelta(2, 3)).toBe(5);

    expect(applyActionPointsDelta(1, -2)).toBe(0);
    expect(applyActionPointsDelta(1, 1)).toBe(2);

    expect(applyTurnDamageDelta(4, -10)).toBe(0);
    expect(applyTurnDamageDelta(4, 6)).toBe(10);
  });

  it('resets turn state correctly preserving life, startingLife and heroName', () => {
    const player = {
      life: 25,
      startingLife: 40,
      floatingPitch: 3,
      actionPoints: 0,
      turnDamage: 8,
      heroName: 'Kassai',
    };

    const reset = createResetTurnState(player);
    expect(reset).toEqual({
      life: 25,
      startingLife: 40,
      floatingPitch: 0,
      actionPoints: 1,
      turnDamage: 0,
      heroName: 'Kassai',
    });
  });
});
