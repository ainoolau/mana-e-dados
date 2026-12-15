import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type AppTab = 'table' | 'cards' | 'journal' | 'dice';
export type AppTheme = 'arcane' | 'duo-campaign';

export interface AppState {
  activeTab: AppTab;
  theme: AppTheme;
  journalDraftRequested: boolean;
  isAboutOpen: boolean;
  setActiveTab: (tab: AppTab) => void;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  requestJournalDraft: () => void;
  clearJournalDraftRequest: () => void;
  setAboutOpen: (isOpen: boolean) => void;
}

export const APP_STORAGE_KEY = 'mana-e-dados-app-v1';

/**
 * Global application navigation, theme, and transient UI shell state.
 */
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeTab: 'table',
      theme: 'arcane',
      journalDraftRequested: false,
      isAboutOpen: false,
      setActiveTab: (tab) => set({ activeTab: tab }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'arcane' ? 'duo-campaign' : 'arcane',
        })),
      requestJournalDraft: () =>
        set({
          journalDraftRequested: true,
          activeTab: 'journal',
        }),
      clearJournalDraftRequest: () => set({ journalDraftRequested: false }),
      setAboutOpen: (isOpen) => set({ isAboutOpen: isOpen }),
    }),
    {
      name: APP_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        activeTab: state.activeTab,
        theme: state.theme,
      }),
    },
  ),
);
