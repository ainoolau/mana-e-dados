import { beforeEach, describe, expect, it } from 'vitest';
import { APP_STORAGE_KEY, normalizeAppTheme, useAppStore } from './useAppStore';

describe('useAppStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useAppStore.setState({
      activeTab: 'table',
      theme: 'twilight-aurora',
      autoFillJournalNotes: true,
      journalDraftRequested: false,
      journalDraftPrefill: null,
      isAboutOpen: false,
    });
  });

  it('starts with expected default state', () => {
    const state = useAppStore.getState();
    expect(state.activeTab).toBe('table');
    expect(state.theme).toBe('twilight-aurora');
    expect(state.autoFillJournalNotes).toBe(true);
    expect(state.journalDraftRequested).toBe(false);
    expect(state.journalDraftPrefill).toBeNull();
    expect(state.isAboutOpen).toBe(false);
  });

  it('switches active tab via setActiveTab', () => {
    useAppStore.getState().setActiveTab('cards');
    expect(useAppStore.getState().activeTab).toBe('cards');
  });

  it('sets and cycles between all three 60-30-10 themes', () => {
    useAppStore.getState().cycleTheme();
    expect(useAppStore.getState().theme).toBe('velvet-plum');

    useAppStore.getState().cycleTheme();
    expect(useAppStore.getState().theme).toBe('arcane-garden');

    useAppStore.getState().cycleTheme();
    expect(useAppStore.getState().theme).toBe('twilight-aurora');
  });

  it('migrates legacy v1 themes gracefully', () => {
    expect(normalizeAppTheme('duo-campaign')).toBe('velvet-plum');
    expect(normalizeAppTheme('arcane')).toBe('twilight-aurora');
    expect(normalizeAppTheme('unknown')).toBe('twilight-aurora');
  });

  it('requests journal draft with matchup prefill and switches to journal tab', () => {
    useAppStore.getState().requestJournalDraft({
      opponentName: 'Ana',
      playerHero: 'Aurora',
      opponentHero: 'Enigma',
      outcome: 'win',
    });

    const state = useAppStore.getState();
    expect(state.activeTab).toBe('journal');
    expect(state.journalDraftRequested).toBe(true);
    expect(state.journalDraftPrefill?.opponentName).toBe('Ana');

    useAppStore.getState().clearJournalDraftRequest();
    expect(useAppStore.getState().journalDraftRequested).toBe(false);
    expect(useAppStore.getState().journalDraftPrefill).toBeNull();
  });

  it('persists activeTab, theme, and autoFillJournalNotes in localStorage', () => {
    useAppStore.getState().setActiveTab('dice');
    useAppStore.getState().setTheme('arcane-garden');
    useAppStore.getState().setAutoFillJournalNotes(false);
    useAppStore.getState().setAboutOpen(true);

    const raw = localStorage.getItem(APP_STORAGE_KEY);
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw as string) as { state: Record<string, unknown> };
    expect(parsed.state).toEqual({
      activeTab: 'dice',
      theme: 'arcane-garden',
      autoFillJournalNotes: false,
    });
  });
});
