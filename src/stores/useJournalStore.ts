import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getTodayIsoDate } from '../domain/journalFilters';
import { deleteRemoteRecord } from '../services/cloudSync';
import type { MatchupEntry, MatchupOutcome, OpponentProfile } from '../types/journal';

export const JOURNAL_STORAGE_KEY = 'mana-e-dados-journal-v1';

export interface AddOpponentInput {
  name: string;
  mainHero?: string;
  generalNotes?: string;
  accentColor?: string;
}

export type OpponentUpdates = Partial<
  Pick<OpponentProfile, 'name' | 'mainHero' | 'generalNotes' | 'accentColor'>
>;

export interface AddMatchupEntryInput {
  opponentId: string;
  date?: string;
  matchup: string;
  outcome: MatchupOutcome;
  notes: string;
}

export type MatchupEntryUpdates = Partial<
  Pick<MatchupEntry, 'date' | 'matchup' | 'outcome' | 'notes'>
>;

export interface JournalState {
  opponents: OpponentProfile[];
  entries: MatchupEntry[];
  addOpponent: (input: AddOpponentInput) => string;
  updateOpponent: (id: string, updates: OpponentUpdates) => void;
  deleteOpponent: (id: string) => void;
  addMatchupEntry: (input: AddMatchupEntryInput) => string;
  updateMatchupEntry: (id: string, updates: MatchupEntryUpdates) => void;
  deleteMatchupEntry: (id: string) => void;
}

function createRecordId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeOptionalText(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

/**
 * Persisted local journal store for opponent profiles and chronological matchup records.
 */
export const useJournalStore = create<JournalState>()(
  persist(
    (set) => ({
      opponents: [],
      entries: [],

      addOpponent: (input) => {
        const id = createRecordId('opp');
        const profile: OpponentProfile = {
          id,
          name: input.name.trim() || 'Oponente',
          mainHero: normalizeOptionalText(input.mainHero),
          generalNotes: input.generalNotes ?? '',
          accentColor: input.accentColor?.trim() || 'gold',
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          opponents: [...state.opponents, profile],
        }));

        return id;
      },

      updateOpponent: (id, updates) =>
        set((state) => ({
          opponents: state.opponents.map((opponent) => {
            if (opponent.id !== id) {
              return opponent;
            }
            return {
              ...opponent,
              ...(updates.name !== undefined
                ? { name: updates.name.trim() || opponent.name }
                : {}),
              ...(updates.mainHero !== undefined
                ? { mainHero: normalizeOptionalText(updates.mainHero) }
                : {}),
              ...(updates.generalNotes !== undefined
                ? { generalNotes: updates.generalNotes }
                : {}),
              ...(updates.accentColor !== undefined
                ? { accentColor: updates.accentColor.trim() || opponent.accentColor }
                : {}),
            };
          }),
        })),

      deleteOpponent: (id) => {
        set((state) => ({
          opponents: state.opponents.filter((opponent) => opponent.id !== id),
          entries: state.entries.filter((entry) => entry.opponentId !== id),
        }));
        void deleteRemoteRecord('opponents', 'id', id);
      },

      addMatchupEntry: (input) => {
        const id = createRecordId('entry');
        const entry: MatchupEntry = {
          id,
          opponentId: input.opponentId,
          date: input.date?.trim() || getTodayIsoDate(),
          matchup: input.matchup.trim(),
          outcome: input.outcome,
          notes: input.notes,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          entries: [entry, ...state.entries],
        }));

        return id;
      },

      updateMatchupEntry: (id, updates) =>
        set((state) => ({
          entries: state.entries.map((entry) => {
            if (entry.id !== id) {
              return entry;
            }
            return {
              ...entry,
              ...(updates.date !== undefined
                ? { date: updates.date.trim() || entry.date }
                : {}),
              ...(updates.matchup !== undefined
                ? { matchup: updates.matchup.trim() }
                : {}),
              ...(updates.outcome !== undefined ? { outcome: updates.outcome } : {}),
              ...(updates.notes !== undefined ? { notes: updates.notes } : {}),
            };
          }),
        })),

      deleteMatchupEntry: (id) => {
        set((state) => ({
          entries: state.entries.filter((entry) => entry.id !== id),
        }));
        void deleteRemoteRecord('matchup_entries', 'id', id);
      },
    }),
    {
      name: JOURNAL_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
