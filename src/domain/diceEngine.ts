import type { DiceRollRecord, DieType, RollMode } from '../types/dice';

export const MAX_DICE_HISTORY = 20;

export const DIE_SIDES: Record<DieType, number> = {
  d4: 4,
  d6: 6,
  d8: 8,
  d10: 10,
  d12: 12,
  d20: 20,
  d100: 100,
};

export const DIE_TYPES: DieType[] = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'];

function createRollId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `roll-${crypto.randomUUID()}`;
  }
  return `roll-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function rollSingleDie(sides: number, rng: () => number): number {
  const raw = Math.floor(rng() * sides) + 1;
  return Math.min(sides, Math.max(1, raw));
}

/**
 * Executes a polyhedral die roll, applying advantage (2d20kh1) or disadvantage (2d20kl1)
 * exclusively for d20 and falling back to normal mode for all other dice.
 */
export function rollDie(
  die: DieType,
  mode: RollMode,
  rng: () => number = Math.random,
  now: Date = new Date(),
): DiceRollRecord {
  const sides = DIE_SIDES[die];
  const effectiveMode: RollMode = die === 'd20' ? mode : 'normal';

  let rolls: number[];
  let result: number;

  if (effectiveMode === 'advantage') {
    const first = rollSingleDie(sides, rng);
    const second = rollSingleDie(sides, rng);
    rolls = [first, second];
    result = Math.max(first, second);
  } else if (effectiveMode === 'disadvantage') {
    const first = rollSingleDie(sides, rng);
    const second = rollSingleDie(sides, rng);
    rolls = [first, second];
    result = Math.min(first, second);
  } else {
    const single = rollSingleDie(sides, rng);
    rolls = [single];
    result = single;
  }

  return {
    id: createRollId(),
    die,
    mode: effectiveMode,
    rolls,
    result,
    isNatural20: die === 'd20' && result === 20,
    isNatural1: die === 'd20' && result === 1,
    timestamp: now.toISOString(),
  };
}

/**
 * Prepends a dice roll record to history and caps the list at maxItems (default 20).
 */
export function appendRollHistory(
  history: DiceRollRecord[],
  record: DiceRollRecord,
  maxItems: number = MAX_DICE_HISTORY,
): DiceRollRecord[] {
  return [record, ...history].slice(0, maxItems);
}
