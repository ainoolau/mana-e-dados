import { describe, expect, it } from 'vitest';
import type { MatchupEntry } from '../types/journal';
import {
  filterMatchupEntries,
  getTodayIsoDate,
  sortMatchupEntriesDesc,
  summarizeMatchupOutcomes,
} from './journalFilters';

const SAMPLE_ENTRIES: MatchupEntry[] = [
  {
    id: 'e-1',
    opponentId: 'opp-1',
    date: '2026-05-01',
    matchup: 'Bravo vs Fai',
    outcome: 'win',
    notes: 'Bloquear cedo e manter dominacao com Pummel.',
    createdAt: '2026-05-01T18:00:00.000Z',
  },
  {
    id: 'e-2',
    opponentId: 'opp-1',
    date: '2026-05-10',
    matchup: 'Bravo vs Dromai',
    outcome: 'loss',
    notes: 'Faltou sideboard contra dragoes com poppers.',
    createdAt: '2026-05-10T19:00:00.000Z',
  },
  {
    id: 'e-3',
    opponentId: 'opp-1',
    date: '2026-05-10',
    matchup: 'Bravo vs Dromai (G2)',
    outcome: 'practice',
    notes: 'Ajustado 6 poppers no deck principal.',
    createdAt: '2026-05-10T20:30:00.000Z',
  },
  {
    id: 'e-4',
    opponentId: 'opp-2',
    date: '2026-05-12',
    matchup: 'Katsu vs Azalea',
    outcome: 'win',
    notes: 'Sideboard com Arcane Barrier zero.',
    createdAt: '2026-05-12T15:00:00.000Z',
  },
];

describe('journalFilters', () => {
  it('formats local calendar date without UTC shift', () => {
    const lateNightLocal = new Date(2026, 4, 9, 23, 55, 0);
    expect(getTodayIsoDate(lateNightLocal)).toBe('2026-05-09');
  });

  it('sorts matchup entries by date descending then createdAt descending without mutating input', () => {
    const originalOrder = SAMPLE_ENTRIES.map((item) => item.id);
    const sorted = sortMatchupEntriesDesc(SAMPLE_ENTRIES);

    expect(sorted.map((item) => item.id)).toEqual(['e-4', 'e-3', 'e-2', 'e-1']);
    expect(SAMPLE_ENTRIES.map((item) => item.id)).toEqual(originalOrder);
  });

  it('filters by opponentId, case-insensitive query in matchup or notes, and exact date', () => {
    const byOpponent = filterMatchupEntries(SAMPLE_ENTRIES, { opponentId: 'opp-1' });
    expect(byOpponent.map((item) => item.id)).toEqual(['e-3', 'e-2', 'e-1']);

    const byNotesQuery = filterMatchupEntries(SAMPLE_ENTRIES, {
      opponentId: 'opp-1',
      query: 'POPPERS',
    });
    expect(byNotesQuery.map((item) => item.id)).toEqual(['e-3', 'e-2']);

    const byMatchupAndDate = filterMatchupEntries(SAMPLE_ENTRIES, {
      opponentId: 'opp-1',
      query: 'g2',
      date: '2026-05-10',
    });
    expect(byMatchupAndDate.map((item) => item.id)).toEqual(['e-3']);

    const noMatchDate = filterMatchupEntries(SAMPLE_ENTRIES, {
      opponentId: 'opp-1',
      date: '2026-05-12',
    });
    expect(noMatchDate).toEqual([]);
  });

  it('summarizes win, loss, practice, and total counts', () => {
    const opp1Entries = filterMatchupEntries(SAMPLE_ENTRIES, { opponentId: 'opp-1' });
    expect(summarizeMatchupOutcomes(opp1Entries)).toEqual({
      wins: 1,
      losses: 1,
      practices: 1,
      total: 3,
    });
    expect(summarizeMatchupOutcomes([])).toEqual({
      wins: 0,
      losses: 0,
      practices: 0,
      total: 0,
    });
  });
});
