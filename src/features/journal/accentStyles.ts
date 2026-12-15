import type { MatchupOutcome } from '../../types/journal';

export type JournalAccentColor = 'gold' | 'red' | 'yellow' | 'blue' | 'teal' | 'thyme';

export interface AccentStyleConfig {
  key: JournalAccentColor;
  label: string;
  barClass: string;
  dotClass: string;
  badgeClass: string;
  borderClass: string;
}

export const JOURNAL_ACCENT_OPTIONS: AccentStyleConfig[] = [
  {
    key: 'gold',
    label: 'Ouro',
    barClass: 'bg-gold',
    dotClass: 'bg-gold',
    badgeClass: 'bg-gold/15 text-gold border-gold/45',
    borderClass: 'border-gold/45',
  },
  {
    key: 'red',
    label: 'Rubi',
    barClass: 'bg-pitch-red',
    dotClass: 'bg-pitch-red',
    badgeClass: 'bg-pitch-red/20 text-cashmere border-pitch-red/45',
    borderClass: 'border-pitch-red/45',
  },
  {
    key: 'yellow',
    label: 'Âmbar',
    barClass: 'bg-pitch-yellow',
    dotClass: 'bg-pitch-yellow',
    badgeClass: 'bg-pitch-yellow/20 text-cashmere border-pitch-yellow/45',
    borderClass: 'border-pitch-yellow/45',
  },
  {
    key: 'blue',
    label: 'Safira',
    barClass: 'bg-pitch-blue',
    dotClass: 'bg-pitch-blue',
    badgeClass: 'bg-pitch-blue/25 text-cashmere border-pitch-blue/50',
    borderClass: 'border-pitch-blue/50',
  },
  {
    key: 'teal',
    label: 'Esmeralda',
    barClass: 'bg-heal-teal',
    dotClass: 'bg-heal-teal',
    badgeClass: 'bg-heal-teal/20 text-cashmere border-heal-teal/45',
    borderClass: 'border-heal-teal/45',
  },
  {
    key: 'thyme',
    label: 'Tomilho',
    barClass: 'bg-thyme-hover',
    dotClass: 'bg-thyme-hover',
    badgeClass: 'bg-thyme/50 text-cashmere border-thyme-hover/60',
    borderClass: 'border-thyme-hover/60',
  },
];

const ACCENT_MAP: Record<JournalAccentColor, AccentStyleConfig> = Object.fromEntries(
  JOURNAL_ACCENT_OPTIONS.map((option) => [option.key, option]),
) as Record<JournalAccentColor, AccentStyleConfig>;

/**
 * Resolves a semantic accent color key to Design System Tailwind classes.
 */
export function getAccentStyle(color?: string): AccentStyleConfig {
  if (color && color in ACCENT_MAP) {
    return ACCENT_MAP[color as JournalAccentColor];
  }
  return ACCENT_MAP.gold;
}

export interface OutcomeStyleConfig {
  value: MatchupOutcome;
  label: string;
  badgeClass: string;
  selectedButtonClass: string;
}

const OUTCOME_STYLE_MAP: Record<MatchupOutcome, OutcomeStyleConfig> = {
  win: {
    value: 'win',
    label: 'Vitória',
    badgeClass: 'border-heal-teal/45 bg-heal-teal/20 text-cashmere',
    selectedButtonClass: 'border-heal-teal bg-heal-teal/25 text-cashmere',
  },
  loss: {
    value: 'loss',
    label: 'Derrota',
    badgeClass: 'border-pitch-red/45 bg-pitch-red/20 text-cashmere',
    selectedButtonClass: 'border-pitch-red bg-pitch-red/25 text-cashmere',
  },
  practice: {
    value: 'practice',
    label: 'Treino',
    badgeClass: 'border-pitch-yellow/45 bg-pitch-yellow/20 text-cashmere',
    selectedButtonClass: 'border-pitch-yellow bg-pitch-yellow/25 text-cashmere',
  },
};

export const MATCHUP_OUTCOME_OPTIONS: OutcomeStyleConfig[] = [
  OUTCOME_STYLE_MAP.win,
  OUTCOME_STYLE_MAP.loss,
  OUTCOME_STYLE_MAP.practice,
];

/**
 * Resolves display metadata and badge classes for a matchup outcome.
 */
export function getOutcomeStyle(outcome: MatchupOutcome): OutcomeStyleConfig {
  return OUTCOME_STYLE_MAP[outcome];
}

/**
 * Formats an ISO YYYY-MM-DD date string to Brazilian DD/MM/YYYY display.
 */
export function formatIsoDateBr(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) {
    return isoDate;
  }
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
