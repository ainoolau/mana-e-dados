import type { PitchValue } from '../types/fab';

export type ParsedFabrarySection = 'hero' | 'equipment' | 'mainDeck' | 'sideboard';

export interface ParsedFabraryCard {
  name: string;
  pitch: PitchValue | null;
  quantity: number;
  section: ParsedFabrarySection;
}

export interface ParsedFabraryDeck {
  name?: string;
  format?: 'cc' | 'blitz';
  heroName?: string;
  sourceUrl?: string;
  cards: ParsedFabraryCard[];
}

export interface ParsedSectionCounts {
  hero: number;
  equipment: number;
  mainDeck: number;
  sideboard: number;
  total: number;
}

export const FABRARY_DECK_URL_PATTERN =
  /^https:\/\/(?:www\.)?fabrary\.net\/decks\/([A-Za-z0-9_-]{6,64})(?:[/?#].*)?$/;

const SECTION_HEADER_MAP: Record<string, ParsedFabrarySection> = {
  hero: 'hero',
  'arena cards': 'equipment',
  arena: 'equipment',
  weapons: 'equipment',
  weapon: 'equipment',
  equipment: 'equipment',
  'weapon / equipment': 'equipment',
  'weapons & equipment': 'equipment',
  'weapons and equipment': 'equipment',
  'deck cards': 'mainDeck',
  'main deck': 'mainDeck',
  maindeck: 'mainDeck',
  main: 'mainDeck',
  deck: 'mainDeck',
  inventory: 'sideboard',
  sideboard: 'sideboard',
  'sideboard / inventory': 'sideboard',
  'inventory / sideboard': 'sideboard',
};

const CARD_LINE_PATTERN =
  /^(\d+)\s*[xX]?\s+(.+?)(?:\s*\((red|yellow|blue|1|2|3)\))?$/i;

/**
 * Extracts and validates a Fabrary deck ID from a public HTTPS Fabrary deck URL.
 * Rejects non-HTTPS schemes, credentials, ports, and any non-fabrary.net domain.
 */
export function extractFabraryDeckId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  const match = FABRARY_DECK_URL_PATTERN.exec(trimmed);
  if (!match?.[1]) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    const isAllowedHost =
      parsed.hostname === 'fabrary.net' || parsed.hostname === 'www.fabrary.net';
    if (
      parsed.protocol !== 'https:' ||
      !isAllowedHost ||
      parsed.username !== '' ||
      parsed.password !== '' ||
      parsed.port !== ''
    ) {
      return null;
    }
    return match[1];
  } catch {
    return null;
  }
}

/**
 * Builds the canonical HTTPS URL for a validated Fabrary deck ID.
 */
export function buildCanonicalFabraryUrl(deckId: string): string {
  return `https://fabrary.net/decks/${deckId}`;
}

/**
 * Parses format and hero name from Fabrary's `og:description` meta text.
 */
export function parseFabraryMetaDescription(description: string): {
  format?: 'cc' | 'blitz';
  heroName?: string;
} {
  const cleaned = description.trim();
  if (!cleaned) {
    return {};
  }

  const head = cleaned.split('|')[0]?.trim() ?? cleaned;
  let format: 'cc' | 'blitz' | undefined;
  let remainder = head;

  if (/^classic constructed\b/i.test(head)) {
    format = 'cc';
    remainder = head.replace(/^classic constructed\b[\s:-]*/i, '').trim();
  } else if (/^cc\b/i.test(head)) {
    format = 'cc';
    remainder = head.replace(/^cc\b[\s:-]*/i, '').trim();
  } else if (/^blitz\b/i.test(head)) {
    format = 'blitz';
    remainder = head.replace(/^blitz\b[\s:-]*/i, '').trim();
  }

  const deckMatch = /^(.*?)\s+deck(?:list)?\s+by\b/i.exec(remainder);
  const rawHero = deckMatch?.[1]?.trim() ?? '';
  const heroName = rawHero.length > 0 ? rawHero : undefined;

  return {
    ...(format ? { format } : {}),
    ...(heroName ? { heroName } : {}),
  };
}

function parsePitchToken(token: string | undefined): PitchValue | null {
  if (!token) {
    return null;
  }
  const normalized = token.trim().toLowerCase();
  if (normalized === 'red' || normalized === '1') return 1;
  if (normalized === 'yellow' || normalized === '2') return 2;
  if (normalized === 'blue' || normalized === '3') return 3;
  return null;
}

function parseDeckFormatValue(value: string): 'cc' | 'blitz' | undefined {
  const normalized = value.trim().toLowerCase();
  if (normalized === 'cc' || normalized.includes('classic constructed')) {
    return 'cc';
  }
  if (normalized.includes('blitz')) {
    return 'blitz';
  }
  return undefined;
}

function parseSectionHeader(line: string): ParsedFabrarySection | null {
  if (/^\d/.test(line)) {
    return null;
  }
  const normalized = line
    .replace(/\s*\(\d+\)\s*$/i, '')
    .replace(/:+$/, '')
    .trim()
    .toLowerCase();
  return SECTION_HEADER_MAP[normalized] ?? null;
}

function inferSection(
  cardName: string,
  heroName: string | undefined,
): ParsedFabrarySection {
  if (heroName && cardName.trim().toLowerCase() === heroName.trim().toLowerCase()) {
    return 'hero';
  }
  return 'mainDeck';
}

/**
 * Parses exported Fabrary plain-text decklists into structured cards and metadata.
 */
export function parseFabraryDeckText(rawText: string): ParsedFabraryDeck {
  const lines = rawText.replace(/\r\n?/g, '\n').split('\n');
  let name: string | undefined;
  let format: 'cc' | 'blitz' | undefined;
  let heroName: string | undefined;
  let sourceUrl: string | undefined;
  let currentSection: ParsedFabrarySection | null = null;

  const cards: ParsedFabraryCard[] = [];
  const cardIndexByKey = new Map<string, number>();

  const pushCard = (entry: ParsedFabraryCard) => {
    const key = `${entry.section}::${entry.name.toLowerCase()}::${entry.pitch ?? 'np'}`;
    const existingIndex = cardIndexByKey.get(key);
    if (existingIndex !== undefined) {
      const existing = cards[existingIndex];
      if (existing) {
        existing.quantity += entry.quantity;
      }
      return;
    }
    cardIndexByKey.set(key, cards.length);
    cards.push(entry);
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || /^[-=]{3,}$/.test(line)) {
      continue;
    }

    const headerMatch = /^(name|hero|format|url|link|source)\s*:\s*(.+)$/i.exec(line);
    if (headerMatch?.[1] && headerMatch[2]) {
      const key = headerMatch[1].toLowerCase();
      const value = headerMatch[2].trim();
      if (key === 'name' && value) {
        name = value;
      } else if (key === 'hero' && value) {
        heroName = value;
      } else if (key === 'format') {
        const parsedFormat = parseDeckFormatValue(value);
        if (parsedFormat) {
          format = parsedFormat;
        }
      } else if ((key === 'url' || key === 'link' || key === 'source') && value) {
        const deckId = extractFabraryDeckId(value);
        if (deckId) {
          sourceUrl = buildCanonicalFabraryUrl(deckId);
        }
      }
      continue;
    }

    const sectionHeader = parseSectionHeader(line);
    if (sectionHeader) {
      currentSection = sectionHeader;
      continue;
    }

    const cardMatch = CARD_LINE_PATTERN.exec(line);
    if (!cardMatch?.[1] || !cardMatch[2]) {
      continue;
    }

    const quantity = Number.parseInt(cardMatch[1], 10);
    const cardName = cardMatch[2].trim();
    if (!Number.isFinite(quantity) || quantity <= 0 || !cardName) {
      continue;
    }

    const pitch = parsePitchToken(cardMatch[3]);
    let section: ParsedFabrarySection =
      currentSection ?? inferSection(cardName, heroName);

    if (
      section === 'equipment' &&
      heroName &&
      cardName.toLowerCase() === heroName.toLowerCase()
    ) {
      section = 'hero';
    }

    pushCard({
      name: cardName,
      pitch,
      quantity,
      section,
    });
  }

  const hasHeroCard = cards.some((card) => card.section === 'hero');
  if (!hasHeroCard && heroName) {
    cards.unshift({
      name: heroName,
      pitch: null,
      quantity: 1,
      section: 'hero',
    });
  } else if (!heroName) {
    const heroCard = cards.find((card) => card.section === 'hero');
    if (heroCard) {
      heroName = heroCard.name;
    }
  }

  return {
    ...(name ? { name } : {}),
    ...(format ? { format } : {}),
    ...(heroName ? { heroName } : {}),
    ...(sourceUrl ? { sourceUrl } : {}),
    cards,
  };
}

/**
 * Counts total card quantities per section in a parsed Fabrary decklist.
 */
export function countParsedFabrarySections(
  parsed: ParsedFabraryDeck,
): ParsedSectionCounts {
  let hero = 0;
  let equipment = 0;
  let mainDeck = 0;
  let sideboard = 0;

  for (const card of parsed.cards) {
    if (card.section === 'hero') {
      hero += card.quantity;
    } else if (card.section === 'equipment') {
      equipment += card.quantity;
    } else if (card.section === 'sideboard') {
      sideboard += card.quantity;
    } else {
      mainDeck += card.quantity;
    }
  }

  return {
    hero,
    equipment,
    mainDeck,
    sideboard,
    total: hero + equipment + mainDeck + sideboard,
  };
}
