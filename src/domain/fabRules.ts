import { FabFormat, PitchValue, PlayerTableState } from '../types/fab';

export function getStartingLifeForFormat(format: FabFormat, customLife?: number): number {
  if (format === 'cc') {
    return 40;
  }
  if (format === 'blitz') {
    return 20;
  }
  if (format === 'custom') {
    if (typeof customLife === 'number' && Number.isInteger(customLife) && customLife >= 1) {
      return customLife;
    }
    return 40;
  }
  return 40;
}

export function createInitialPlayerState(startingLife: number, heroName?: string): PlayerTableState {
  const safeLife = startingLife >= 1 ? startingLife : 40;
  return {
    life: safeLife,
    startingLife: safeLife,
    floatingPitch: 0,
    actionPoints: 1,
    turnDamage: 0,
    heroName,
  };
}

export function applyLifeDelta(currentLife: number, delta: number): number {
  const next = currentLife + delta;
  return next < 0 ? 0 : next;
}

export function getPitchResourceValue(pitch: PitchValue): number {
  switch (pitch) {
    case 1:
      return 1;
    case 2:
      return 2;
    case 3:
      return 3;
    default:
      return 0;
  }
}

export function applyFloatingPitchDelta(current: number, delta: number): number {
  const next = current + delta;
  return next < 0 ? 0 : next;
}

export function applyActionPointsDelta(current: number, delta: number): number {
  const next = current + delta;
  return next < 0 ? 0 : next;
}

export function applyTurnDamageDelta(current: number, delta: number): number {
  const next = current + delta;
  return next < 0 ? 0 : next;
}

export function createResetTurnState(player: PlayerTableState): PlayerTableState {
  return {
    ...player,
    floatingPitch: 0,
    actionPoints: 1,
    turnDamage: 0,
  };
}
