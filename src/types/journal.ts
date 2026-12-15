export type MatchupOutcome = 'win' | 'loss' | 'practice';

export interface OpponentProfile {
  id: string;
  name: string;
  mainHero?: string;
  generalNotes: string;
  accentColor: string;
  createdAt: string;
}

export interface MatchupEntry {
  id: string;
  opponentId: string;
  date: string;
  matchup: string;
  outcome: MatchupOutcome;
  notes: string;
  createdAt: string;
}
