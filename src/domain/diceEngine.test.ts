import { describe, expect, it } from 'vitest';
import type { DiceRollRecord, DieType } from '../types/dice';
import {
  appendRollHistory,
  DIE_SIDES,
  DIE_TYPES,
  MAX_DICE_HISTORY,
  rollDie,
} from './diceEngine';

function createSequenceRng(values: number[]): () => number {
  let index = 0;
  return () => {
    const value = values[index] ?? 0;
    index += 1;
    return value;
  };
}

describe('diceEngine', () => {
  it('rolls within [1, sides] for every polyhedral die from d4 to d100', () => {
    for (const die of DIE_TYPES) {
      const minRoll = rollDie(die, 'normal', () => 0);
      const maxRoll = rollDie(die, 'normal', () => 0.9999);

      expect(minRoll.result).toBe(1);
      expect(minRoll.rolls).toEqual([1]);
      expect(maxRoll.result).toBe(DIE_SIDES[die]);
      expect(maxRoll.rolls).toEqual([DIE_SIDES[die]]);
    }
  });

  it('forces normal mode on non-d20 dice even when advantage or disadvantage is requested', () => {
    const nonD20Dice: DieType[] = ['d4', 'd6', 'd8', 'd10', 'd12', 'd100'];

    for (const die of nonD20Dice) {
      const advRecord = rollDie(die, 'advantage', createSequenceRng([0.5, 0.9]));
      const disRecord = rollDie(die, 'disadvantage', createSequenceRng([0.5, 0.1]));

      expect(advRecord.mode).toBe('normal');
      expect(advRecord.rolls).toHaveLength(1);
      expect(disRecord.mode).toBe('normal');
      expect(disRecord.rolls).toHaveLength(1);
    }
  });

  it('computes advantage (2d20kh1) preserving both rolls and keeping the higher value', () => {
    // 0.15 * 20 + 1 = 4; 0.80 * 20 + 1 = 17
    const record = rollDie(
      'd20',
      'advantage',
      createSequenceRng([0.15, 0.8]),
      new Date('2026-05-10T12:00:00.000Z'),
    );

    expect(record.mode).toBe('advantage');
    expect(record.rolls).toEqual([4, 17]);
    expect(record.result).toBe(17);
    expect(record.isNatural20).toBe(false);
    expect(record.isNatural1).toBe(false);
    expect(record.timestamp).toBe('2026-05-10T12:00:00.000Z');
  });

  it('computes disadvantage (2d20kl1) preserving both rolls and keeping the lower value', () => {
    // 0.85 * 20 + 1 = 18; 0.10 * 20 + 1 = 3
    const record = rollDie('d20', 'disadvantage', createSequenceRng([0.85, 0.1]));

    expect(record.mode).toBe('disadvantage');
    expect(record.rolls).toEqual([18, 3]);
    expect(record.result).toBe(3);
    expect(record.isNatural20).toBe(false);
    expect(record.isNatural1).toBe(false);
  });

  it('flags natural 20 and natural 1 exclusively on d20 results', () => {
    const nat20 = rollDie('d20', 'advantage', createSequenceRng([0.2, 0.99]));
    expect(nat20.rolls).toEqual([5, 20]);
    expect(nat20.result).toBe(20);
    expect(nat20.isNatural20).toBe(true);
    expect(nat20.isNatural1).toBe(false);

    const nat1 = rollDie('d20', 'disadvantage', createSequenceRng([0.9, 0.0]));
    expect(nat1.rolls).toEqual([19, 1]);
    expect(nat1.result).toBe(1);
    expect(nat1.isNatural1).toBe(true);
    expect(nat1.isNatural20).toBe(false);

    const d100RollOf20 = rollDie('d100', 'normal', () => 0.19);
    expect(d100RollOf20.result).toBe(20);
    expect(d100RollOf20.isNatural20).toBe(false);
  });

  it('prepends newest roll first and caps history at 20 items', () => {
    let history: DiceRollRecord[] = [];
    for (let i = 1; i <= 25; i += 1) {
      const record = rollDie('d6', 'normal', () => 0, new Date(2026, 0, i));
      history = appendRollHistory(history, { ...record, id: `roll-${i}` });
    }

    expect(history).toHaveLength(MAX_DICE_HISTORY);
    expect(history[0]?.id).toBe('roll-25');
    expect(history[19]?.id).toBe('roll-6');
  });
});
