import { describe, expect, it } from 'vitest';
import {
  applyActionPointsDelta,
  applyFloatingPitchDelta,
  applyLifeDelta,
  applyTurnDamageDelta,
  createInitialPlayerState,
  createResetTurnState,
  getPitchResourceValue,
  getStartingLifeForFormat,
  normalizeTableFormat,
} from './fabRules';

describe('fabRules domain', () => {
  it('normalizes legacy and current table formats into adult or young', () => {
    expect(normalizeTableFormat('adult')).toBe('adult');
    expect(normalizeTableFormat('cc')).toBe('adult');
    expect(normalizeTableFormat('custom')).toBe('adult');
    expect(normalizeTableFormat('young')).toBe('young');
    expect(normalizeTableFormat('blitz')).toBe('young');
    expect(normalizeTableFormat(undefined)).toBe('young');
  });

  it('gets default starting life for adult and young formats', () => {
    expect(getStartingLifeForFormat('adult')).toBe(40);
    expect(getStartingLifeForFormat('young')).toBe(20);
  });

  it('creates initial player state', () => {
    const state = createInitialPlayerState(30, 'Kano, Dracai of Aether');
    expect(state).toEqual({
      life: 30,
      startingLife: 30,
      floatingPitch: 0,
      actionPoints: 1,
      turnDamage: 0,
      heroName: 'Kano, Dracai of Aether',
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

  it('resets turn resources preserving life, startingLife and heroName', () => {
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
