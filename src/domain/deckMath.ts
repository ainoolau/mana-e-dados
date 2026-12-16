import type { DeckCardEntry, DeckSection, FabCard, FabDeck } from '../types/fab';

export type { DeckSection };

export interface PitchCurve {
  pitch1: number;
  pitch2: number;
  pitch3: number;
  noPitch: number;
  totalMainDeck: number;
}

export interface DeckFormatLimits {
  minMainDeck: number;
  maxEquipment: number;
  maxCopiesPerCard: number;
}

export interface DeckValidationResult {
  isValid: boolean;
  hasHero: boolean;
  equipmentCount: number;
  maxEquipment: number;
  mainDeckCount: number;
  minMainDeck: number;
  sideboardCount: number;
  totalDeckCards: number;
  overCopyLimitCards: string[];
  warnings: string[];
}

const EQUIPMENT_TYPE_KEYWORDS = new Set([
  'weapon',
  'equipment',
  'off-hand',
  'head',
  'chest',
  'arms',
  'legs',
]);

/**
 * Sums total card quantities in a deck section, ignoring non-positive quantities.
 */
export function countSectionCards(entries: DeckCardEntry[]): number {
  return entries.reduce((total, entry) => {
    const qty = Number.isFinite(entry.quantity) ? Math.max(0, entry.quantity) : 0;
    return total + qty;
  }, 0);
}

/**
 * Calculates the Pitch 1/2/3 and no-pitch distribution across the Main Deck.
 */
export function calculatePitchCurve(mainDeck: DeckCardEntry[]): PitchCurve {
  let pitch1 = 0;
  let pitch2 = 0;
  let pitch3 = 0;
  let noPitch = 0;

  for (const entry of mainDeck) {
    const qty = Number.isFinite(entry.quantity) ? Math.max(0, entry.quantity) : 0;
    if (qty === 0) {
      continue;
    }

    if (entry.card.pitch === 1) {
      pitch1 += qty;
    } else if (entry.card.pitch === 2) {
      pitch2 += qty;
    } else if (entry.card.pitch === 3) {
      pitch3 += qty;
    } else {
      noPitch += qty;
    }
  }

  return {
    pitch1,
    pitch2,
    pitch3,
    noPitch,
    totalMainDeck: pitch1 + pitch2 + pitch3 + noPitch,
  };
}

/**
 * Returns official Flesh and Blood deck construction limits for CC or Blitz.
 */
export function getDeckFormatLimits(format: 'cc' | 'blitz'): DeckFormatLimits {
  if (format === 'blitz') {
    return {
      minMainDeck: 40,
      maxEquipment: 11,
      maxCopiesPerCard: 2,
    };
  }

  return {
    minMainDeck: 60,
    maxEquipment: 11,
    maxCopiesPerCard: 3,
  };
}

/**
 * Infers the target deck section (hero, equipment, or mainDeck) from card types.
 */
export function inferCardDeckSection(card: FabCard): DeckSection {
  const normalizedTypes = card.types.map((typeName) => typeName.trim().toLowerCase());

  if (normalizedTypes.some((typeName) => typeName === 'hero')) {
    return 'hero';
  }

  if (
    normalizedTypes.some((typeName) =>
      Array.from(EQUIPMENT_TYPE_KEYWORDS).some(
        (keyword) => typeName === keyword || typeName.split(/\s+/).includes(keyword),
      ),
    )
  ) {
    return 'equipment';
  }

  return 'mainDeck';
}

/**
 * Validates hero presence, equipment cap, minimum main deck size, and copy limits.
 */
export function validateDeck(deck: FabDeck): DeckValidationResult {
  const limits = getDeckFormatLimits(deck.format);
  const hasHero = deck.hero !== null;
  const equipmentCount = countSectionCards(deck.equipment);
  const mainDeckCount = countSectionCards(deck.mainDeck);
  const sideboard = deck.sideboard ?? [];
  const sideboardCount = countSectionCards(sideboard);
  const totalDeckCards = (hasHero ? 1 : 0) + equipmentCount + mainDeckCount + sideboardCount;
  const ccCardPoolCount = equipmentCount + mainDeckCount + sideboardCount;

  const copiesByCardIdentity = new Map<string, { name: string; total: number }>();

  for (const entry of deck.mainDeck) {
    const qty = Number.isFinite(entry.quantity) ? Math.max(0, entry.quantity) : 0;
    if (qty === 0) {
      continue;
    }

    const identityKey = `${entry.card.name.trim().toLowerCase()}::${entry.card.pitch ?? 'none'}`;
    const existing = copiesByCardIdentity.get(identityKey);
    if (existing) {
      existing.total += qty;
    } else {
      copiesByCardIdentity.set(identityKey, { name: entry.card.name, total: qty });
    }
  }

  const overCopyLimitCards: string[] = [];
  for (const record of copiesByCardIdentity.values()) {
    if (record.total > limits.maxCopiesPerCard && !overCopyLimitCards.includes(record.name)) {
      overCopyLimitCards.push(record.name);
    }
  }

  const warnings: string[] = [];
  if (!hasHero) {
    warnings.push('Selecione um Herói para o deck.');
  }
  if (equipmentCount > limits.maxEquipment) {
    warnings.push(
      `Limite de ${limits.maxEquipment} cartas em Armas e Equipamentos excedido (${equipmentCount}/${limits.maxEquipment}).`,
    );
  }
  if (mainDeckCount < limits.minMainDeck) {
    warnings.push(
      `Main Deck precisa de pelo menos ${limits.minMainDeck} cartas (atual: ${mainDeckCount}).`,
    );
  }
  if (overCopyLimitCards.length > 0) {
    warnings.push(
      `Limite de ${limits.maxCopiesPerCard} cópias excedido em: ${overCopyLimitCards.join(', ')}.`,
    );
  }
  if (deck.format === 'cc' && ccCardPoolCount > 80) {
    warnings.push(
      `Aviso: o pool em CC ultrapassa 80 cartas (${ccCardPoolCount}/80, exceto Herói).`,
    );
  }

  const isValid =
    hasHero &&
    equipmentCount <= limits.maxEquipment &&
    mainDeckCount >= limits.minMainDeck &&
    overCopyLimitCards.length === 0;

  return {
    isValid,
    hasHero,
    equipmentCount,
    maxEquipment: limits.maxEquipment,
    mainDeckCount,
    minMainDeck: limits.minMainDeck,
    sideboardCount,
    totalDeckCards,
    overCopyLimitCards,
    warnings,
  };
}
