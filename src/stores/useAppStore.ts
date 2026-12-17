import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { MatchupOutcome } from '../types/journal';

export type AppTab = 'table' | 'cards' | 'journal' | 'dice';
export type AppTheme = 'twilight-aurora' | 'velvet-plum' | 'arcane-garden';

export interface JournalDraftPrefill {
  opponentName?: string;
  playerHero?: string;
  opponentHero?: string;
  outcome?: MatchupOutcome;
  notes?: string;
  suggestedNotes?: string;
}

export interface ThemeMeta {
  id: AppTheme;
  name: string;
  subtitle: string;
  themeColorHex: string;
  swatches: [string, string, string];
}

export const THEME_OPTIONS: readonly ThemeMeta[] = [
  {
    id: 'twilight-aurora',
    name: 'Crepúsculo Aurora',
    subtitle: 'Lavanda, índigo e brilho estelar',
    themeColorHex: '#151426',
    swatches: ['#151426', '#2A274A', '#C792EA'],
  },
  {
    id: 'velvet-plum',
    name: 'Veludo Ameixa',
    subtitle: 'Ameixa profundo e ouro rosé',
    themeColorHex: '#1A121F',
    swatches: ['#1A121F', '#32223D', '#E8A0BF'],
  },
  {
    id: 'arcane-garden',
    name: 'Jardim Arcano',
    subtitle: 'Sálvia noturna, marfim e terracota',
    themeColorHex: '#121D1A',
    swatches: ['#121D1A', '#243932', '#E29578'],
  },
] as const;

export function normalizeAppTheme(raw: unknown): AppTheme {
  if (raw === 'twilight-aurora' || raw === 'velvet-plum' || raw === 'arcane-garden') {
    return raw;
  }
  if (raw === 'duo-campaign') {
    return 'velvet-plum';
  }
  return 'twilight-aurora';
}

export interface AppState {
  activeTab: AppTab;
  theme: AppTheme;
  autoFillJournalNotes: boolean;
  journalDraftRequested: boolean;
  journalDraftPrefill: JournalDraftPrefill | null;
  isAboutOpen: boolean;
  setActiveTab: (tab: AppTab) => void;
  setTheme: (theme: AppTheme) => void;
  setAutoFillJournalNotes: (enabled: boolean) => void;
  cycleTheme: () => void;
  requestJournalDraft: (prefill?: JournalDraftPrefill) => void;
  clearJournalDraftRequest: () => void;
  setAboutOpen: (isOpen: boolean) => void;
}

export const APP_STORAGE_KEY = 'mana-e-dados-app-v1';

/**
 * Global application navigation, 60-30-10 theme selection, and transient draft handoff state.
 */
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeTab: 'table',
      theme: 'twilight-aurora',
      autoFillJournalNotes: true,
      journalDraftRequested: false,
      journalDraftPrefill: null,
      isAboutOpen: false,
      setActiveTab: (tab) => set({ activeTab: tab }),
      setTheme: (theme) => set({ theme: normalizeAppTheme(theme) }),
      setAutoFillJournalNotes: (enabled) => set({ autoFillJournalNotes: enabled }),
      cycleTheme: () =>
        set((state) => {
          const order: AppTheme[] = ['twilight-aurora', 'velvet-plum', 'arcane-garden'];
          const currentIndex = order.indexOf(state.theme);
          const nextTheme = order[(currentIndex + 1) % order.length] ?? 'twilight-aurora';
          return { theme: nextTheme };
        }),
      requestJournalDraft: (prefill) =>
        set({
          journalDraftRequested: true,
          journalDraftPrefill: prefill ?? null,
          activeTab: 'journal',
        }),
      clearJournalDraftRequest: () =>
        set({
          journalDraftRequested: false,
          journalDraftPrefill: null,
        }),
      setAboutOpen: (isOpen) => set({ isAboutOpen: isOpen }),
    }),
    {
      name: APP_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        activeTab: state.activeTab,
        theme: state.theme,
        autoFillJournalNotes: state.autoFillJournalNotes,
      }),
      merge: (persisted, current) => {
        const record =
          typeof persisted === 'object' && persisted !== null
            ? (persisted as Partial<
                Pick<AppState, 'activeTab' | 'theme' | 'autoFillJournalNotes'>
              >)
            : {};
        return {
          ...current,
          activeTab: record.activeTab ?? current.activeTab,
          theme: normalizeAppTheme(record.theme),
          autoFillJournalNotes:
            typeof record.autoFillJournalNotes === 'boolean'
              ? record.autoFillJournalNotes
              : true,
        };
      },
    },
  ),
);
