import type { FabFormat, PlayerSeat } from '../../types/fab';

export interface PresetOption {
  label: string;
  format: FabFormat;
  life: number;
}

export const LIFE_PRESET_OPTIONS: readonly PresetOption[] = [
  { label: 'CC (40)', format: 'cc', life: 40 },
  { label: 'Blitz (20)', format: 'blitz', life: 20 },
  { label: 'Herói 30', format: 'custom', life: 30 },
  { label: 'Herói 15', format: 'custom', life: 15 },
];

const DEFAULT_HERO_NAMES = new Set(['Player Hero', 'Opponent Hero']);

/**
 * Parses a positive integer (>= 1) from user input or returns the fallback.
 */
export function parsePositiveInt(raw: string, fallback: number): number {
  const parsed = Number.parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : fallback;
}

/**
 * Returns the localized seat label or a custom hero name when defined.
 */
export function getSeatDisplayName(seat: PlayerSeat, heroName?: string): string {
  const trimmed = heroName?.trim();
  if (trimmed && !DEFAULT_HERO_NAMES.has(trimmed)) {
    return trimmed;
  }
  return seat === 'opponent' ? 'Oponente' : 'Você';
}

/**
 * Formats a non-zero life adjustment delta with an explicit sign.
 */
export function formatLifeDelta(delta: number): string {
  if (delta === 0) {
    return '';
  }
  return delta > 0 ? `+${delta}` : `${delta}`;
}

/**
 * Formats the current match format and starting life for the center bar badge.
 */
export function formatMatchBadgeLabel(format: FabFormat, startingLife: number): string {
  if (format === 'cc') {
    return `CC ${startingLife}`;
  }
  if (format === 'blitz') {
    return `Blitz ${startingLife}`;
  }
  return `Custom ${startingLife}`;
}

/**
 * Picks a uniformly distributed integer in [0, count - 1] using Web Crypto rejection sampling
 * to eliminate modulo bias and guarantee fair first-player draws.
 */
function pickUnbiasedCryptoIndex(count: number): number {
  const maxUint32 = 0x100000000;
  const limit = maxUint32 - (maxUint32 % count);
  const buffer = new Uint32Array(1);

  let value = limit;
  while (value >= limit) {
    globalThis.crypto.getRandomValues(buffer);
    value = buffer[0] ?? 0;
  }
  return value % count;
}

/**
 * Picks one winning pointer ID uniformly from active touches using Web Crypto when available.
 */
export function pickRandomWinnerId(
  pointerIds: readonly number[],
  randomFn?: () => number,
): number | null {
  if (pointerIds.length === 0) {
    return null;
  }

  if (randomFn) {
    const rawIndex = Math.floor(randomFn() * pointerIds.length);
    const safeIndex = Math.max(0, Math.min(pointerIds.length - 1, rawIndex));
    return pointerIds[safeIndex] ?? null;
  }

  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const index = pickUnbiasedCryptoIndex(pointerIds.length);
    return pointerIds[index] ?? null;
  }

  const fallbackIndex = Math.floor(Math.random() * pointerIds.length);
  return pointerIds[fallbackIndex] ?? null;
}
