import type { CardLegality, PitchValue } from '../../types/fab';

interface PitchMeta {
  barClass: string;
  badgeClass: string;
  label: string;
  shortLabel: string;
}

const PITCH_META_MAP: Record<PitchValue, PitchMeta> = {
  1: {
    barClass: 'bg-pitch-red',
    badgeClass: 'border-pitch-red/40 bg-pitch-red/15 text-pitch-red',
    label: 'Pitch 1 · Vermelho',
    shortLabel: 'P1',
  },
  2: {
    barClass: 'bg-pitch-yellow',
    badgeClass: 'border-pitch-yellow/40 bg-pitch-yellow/15 text-pitch-yellow',
    label: 'Pitch 2 · Amarelo',
    shortLabel: 'P2',
  },
  3: {
    barClass: 'bg-pitch-blue',
    badgeClass: 'border-pitch-blue/40 bg-pitch-blue/15 text-pitch-blue',
    label: 'Pitch 3 · Azul',
    shortLabel: 'P3',
  },
};

const NO_PITCH_META: PitchMeta = {
  barClass: 'bg-cashmere/20',
  badgeClass: 'border-cashmere/15 bg-elevated text-muted',
  label: 'Sem Pitch',
  shortLabel: '-',
};

/**
 * Returns semantic pitch color tokens and colorblind-friendly text labels.
 */
export function getPitchMeta(pitch: PitchValue | null): PitchMeta {
  if (pitch === null) {
    return NO_PITCH_META;
  }
  return PITCH_META_MAP[pitch];
}

const LEGALITY_LABELS: Record<CardLegality, string> = {
  cc: 'CC',
  blitz: 'Blitz',
  ll: 'LL',
};

/**
 * Formats a legality code into its compact Portuguese/official badge label.
 */
export function formatLegalityLabel(legality: CardLegality): string {
  return LEGALITY_LABELS[legality];
}
