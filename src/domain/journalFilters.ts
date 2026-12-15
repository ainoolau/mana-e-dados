import type { MatchupEntry } from '../types/journal';

export interface MatchupFilterOptions {
  opponentId: string;
  query?: string;
  date?: string;
}

export interface MatchupOutcomeSummary {
  wins: number;
  losses: number;
  practices: number;
  total: number;
}

/**
 * Returns the local calendar date formatted as ISO YYYY-MM-DD without UTC shift.
 */
export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a new array of matchup entries sorted newest-first by date, then createdAt.
 */
export function sortMatchupEntriesDesc(entries: MatchupEntry[]): MatchupEntry[] {
  return [...entries].sort((a, b) => {
    const dateComparison = b.date.localeCompare(a.date);
    if (dateComparison !== 0) {
      return dateComparison;
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

/**
 * Filters matchup entries by opponent, optional text query, and optional exact ISO date,
 * returning results sorted chronologically newest-first.
 */
export function filterMatchupEntries(
  entries: MatchupEntry[],
  options: MatchupFilterOptions,
): MatchupEntry[] {
  const normalizedQuery = options.query?.trim().toLowerCase() ?? '';
  const normalizedDate = options.date?.trim() ?? '';

  const filtered = entries.filter((entry) => {
    if (entry.opponentId !== options.opponentId) {
      return false;
    }

    if (normalizedDate && entry.date !== normalizedDate) {
      return false;
    }

    if (normalizedQuery) {
      const inMatchup = entry.matchup.toLowerCase().includes(normalizedQuery);
      const inNotes = entry.notes.toLowerCase().includes(normalizedQuery);
      if (!inMatchup && !inNotes) {
        return false;
      }
    }

    return true;
  });

  return sortMatchupEntriesDesc(filtered);
}

/**
 * Summarizes win, loss, practice, and total counts for a list of matchup entries.
 */
export function summarizeMatchupOutcomes(entries: MatchupEntry[]): MatchupOutcomeSummary {
  let wins = 0;
  let losses = 0;
  let practices = 0;

  for (const entry of entries) {
    if (entry.outcome === 'win') {
      wins += 1;
    } else if (entry.outcome === 'loss') {
      losses += 1;
    } else if (entry.outcome === 'practice') {
      practices += 1;
    }
  }

  return {
    wins,
    losses,
    practices,
    total: entries.length,
  };
}
