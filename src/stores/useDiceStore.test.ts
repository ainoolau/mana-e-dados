import { beforeEach, describe, expect, it } from 'vitest';
import { MAX_DICE_HISTORY } from '../domain/diceEngine';
import { useDiceStore } from './useDiceStore';

describe('useDiceStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useDiceStore.setState({
      selectedDie: 'd20',
      rollMode: 'normal',
      history: [],
    });
  });

  it('selects die, updates roll mode, rolls and caps history at 20 items, and clears history', () => {
    const store = useDiceStore.getState();

    expect(store.selectedDie).toBe('d20');
    expect(store.rollMode).toBe('normal');

    store.setRollMode('advantage');
    const firstRoll = store.rollSelectedDie();

    expect(firstRoll.die).toBe('d20');
    expect(firstRoll.mode).toBe('advantage');
    expect(firstRoll.rolls).toHaveLength(2);
    expect(useDiceStore.getState().history).toHaveLength(1);

    store.selectDie('d6');
    expect(useDiceStore.getState().selectedDie).toBe('d6');

    for (let i = 0; i < 25; i += 1) {
      store.rollSelectedDie();
    }

    const afterManyRolls = useDiceStore.getState();
    expect(afterManyRolls.history).toHaveLength(MAX_DICE_HISTORY);
    expect(afterManyRolls.history[0]?.die).toBe('d6');
    expect(afterManyRolls.history[0]?.mode).toBe('normal');

    store.clearHistory();
    expect(useDiceStore.getState().history).toEqual([]);
  });
});
