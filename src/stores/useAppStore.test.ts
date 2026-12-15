import { beforeEach, describe, expect, it } from 'vitest';
import { APP_STORAGE_KEY, useAppStore } from './useAppStore';

describe('useAppStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({
      activeTab: 'table',
      theme: 'arcane',
      journalDraftRequested: false,
      isAboutOpen: false,
    });
  });

  it('initializes with default state', () => {
    const state = useAppStore.getState();

    expect(state.activeTab).toBe('table');
    expect(state.theme).toBe('arcane');
    expect(state.journalDraftRequested).toBe(false);
    expect(state.isAboutOpen).toBe(false);
  });

  it('updates activeTab with setActiveTab', () => {
    useAppStore.getState().setActiveTab('cards');
    expect(useAppStore.getState().activeTab).toBe('cards');

    useAppStore.getState().setActiveTab('dice');
    expect(useAppStore.getState().activeTab).toBe('dice');
  });

  it('updates and toggles theme with setTheme and toggleTheme', () => {
    useAppStore.getState().setTheme('duo-campaign');
    expect(useAppStore.getState().theme).toBe('duo-campaign');

    useAppStore.getState().toggleTheme();
    expect(useAppStore.getState().theme).toBe('arcane');

    useAppStore.getState().toggleTheme();
    expect(useAppStore.getState().theme).toBe('duo-campaign');
  });

  it('switches to journal and sets draft flag on requestJournalDraft', () => {
    useAppStore.getState().requestJournalDraft();
    const state = useAppStore.getState();

    expect(state.activeTab).toBe('journal');
    expect(state.journalDraftRequested).toBe(true);

    useAppStore.getState().clearJournalDraftRequest();
    expect(useAppStore.getState().journalDraftRequested).toBe(false);
    expect(useAppStore.getState().activeTab).toBe('journal');
  });

  it('updates isAboutOpen with setAboutOpen', () => {
    useAppStore.getState().setAboutOpen(true);
    expect(useAppStore.getState().isAboutOpen).toBe(true);

    useAppStore.getState().setAboutOpen(false);
    expect(useAppStore.getState().isAboutOpen).toBe(false);
  });

  it('persists only activeTab and theme in localStorage', () => {
    const store = useAppStore.getState();
    store.setActiveTab('journal');
    store.setTheme('duo-campaign');
    store.requestJournalDraft();
    store.setAboutOpen(true);

    const raw = localStorage.getItem(APP_STORAGE_KEY);
    expect(raw).not.toBeNull();

    const parsed = JSON.parse(raw ?? '{}') as { state?: Record<string, unknown> };
    expect(parsed.state).toEqual({
      activeTab: 'journal',
      theme: 'duo-campaign',
    });
    expect(parsed.state).not.toHaveProperty('journalDraftRequested');
    expect(parsed.state).not.toHaveProperty('isAboutOpen');
  });
});
