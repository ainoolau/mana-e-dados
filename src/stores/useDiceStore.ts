import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { appendRollHistory, MAX_DICE_HISTORY, rollDie } from '../domain/diceEngine';
import type { DiceRollRecord, DieType, RollMode } from '../types/dice';

export const DICE_STORAGE_KEY = 'mana-e-dados-dice-v1';

export interface DiceState {
  selectedDie: DieType;
  rollMode: RollMode;
  history: DiceRollRecord[];
  selectDie: (die: DieType) => void;
  setRollMode: (mode: RollMode) => void;
  rollSelectedDie: () => DiceRollRecord;
  clearHistory: () => void;
}

/**
 * Persisted local store for polyhedral RPG dice selection, roll mode, and roll history.
 */
export const useDiceStore = create<DiceState>()(
  persist(
    (set, get) => ({
      selectedDie: 'd20',
      rollMode: 'normal',
      history: [],

      selectDie: (die) => set({ selectedDie: die }),

      setRollMode: (mode) => set({ rollMode: mode }),

      rollSelectedDie: () => {
        const { selectedDie, rollMode, history } = get();
        const record = rollDie(selectedDie, rollMode);
        set({
          history: appendRollHistory(history, record, MAX_DICE_HISTORY),
        });
        return record;
      },

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: DICE_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
