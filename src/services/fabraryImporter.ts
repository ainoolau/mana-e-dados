import { inferCardDeckSection } from '../domain/deckMath';
import {
  buildCanonicalFabraryUrl,
  extractFabraryDeckId,
  type ParsedFabraryCard,
  type ParsedFabraryDeck,
  type ParsedFabrarySection,
} from '../domain/fabraryParser';
import type { DeckCardEntry, FabCard, PitchValue } from '../types/fab';
import { searchCards } from './goAgainApi';

export interface FabraryLinkPreview {
  deckId: string;
  sourceUrl: string;
  name?: string;
  format?: 'cc' | 'blitz';
  heroName?: string;
  description?: string;
  heroImageUrl?: string;
  needsTextExport: boolean;
}

export interface ResolvedDeckDraft {
  name: string;
  format: 'cc' | 'blitz';
  hero: FabCard | null;
  equipment: DeckCardEntry[];
  mainDeck: DeckCardEntry[];
  sideboard: DeckCardEntry[];
  sourceUrl?: string;
  unresolvedCount: number;
}

const RESOLVE_CONCURRENCY = 4;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeCardName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ');
}

function createFallbackCard(
  name: string,
  pitch: PitchValue | null,
  section: ParsedFabrarySection,
): FabCard {
  const slug =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'card';
  const types =
    section === 'hero'
      ? ['Hero']
      : section === 'equipment'
        ? ['Equipment']
        : ['Action'];

  return {
    id: `fabrary-${slug}-${pitch ?? 'np'}`,
    name,
    pitch,
    cost: null,
    power: null,
    defense: null,
    classes: [],
    types,
    rulesText: '',
    legalities: [],
  };
}

function pickBestCardMatch(
  candidates: FabCard[],
  targetName: string,
  targetPitch: PitchValue | null,
  targetSection: ParsedFabrarySection,
): FabCard | null {
  const normalizedTarget = normalizeCardName(targetName);
  const exactNameMatches = candidates.filter(
    (card) => normalizeCardName(card.name) === normalizedTarget,
  );
  if (exactNameMatches.length === 0) {
    return null;
  }

  if (targetPitch !== null) {
    return exactNameMatches.find((card) => card.pitch === targetPitch) ?? null;
  }

  if (targetSection === 'hero') {
    const heroMatch = exactNameMatches.find((card) =>
      card.types.some((typeName) => typeName.trim().toLowerCase() === 'hero'),
    );
    if (heroMatch) {
      return heroMatch;
    }
  }

  return (
    exactNameMatches.find((card) => card.pitch === null) ??
    exactNameMatches[0] ??
    null
  );
}

function mergeDeckEntry(entries: DeckCardEntry[], card: FabCard, quantity: number): void {
  if (quantity <= 0) {
    return;
  }
  const existing = entries.find((entry) => entry.card.id === card.id);
  if (existing) {
    existing.quantity += quantity;
  } else {
    entries.push({ card, quantity });
  }
}

/**
 * Queries `/api/import-fabrary` to read public Fabrary metadata (title, format, hero, og:image).
 */
export async function fetchFabraryMetadata(
  rawUrl: string,
): Promise<FabraryLinkPreview> {
  const deckId = extractFabraryDeckId(rawUrl);
  if (!deckId) {
    throw new Error(
      'Link inválido. Use uma URL pública do Fabrary (https://fabrary.net/decks/...).',
    );
  }

  const canonicalUrl = buildCanonicalFabraryUrl(deckId);
  let response: Response;
  try {
    response = await fetch(
      `/api/import-fabrary?url=${encodeURIComponent(canonicalUrl)}`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
      },
    );
  } catch {
    throw new Error(
      'Sem conexão com o servidor de importação. Cole a lista exportada em texto.',
    );
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Leitura automática do link indisponível neste ambiente. Cole a lista exportada em texto.',
    );
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload)) {
    throw new Error('Resposta inesperada ao ler o link do Fabrary.');
  }

  if (!response.ok || payload.ok !== true) {
    const errorMessage =
      typeof payload.error === 'string' && payload.error.trim().length > 0
        ? payload.error
        : 'Não foi possível ler este link do Fabrary. Cole a lista em texto.';
    throw new Error(errorMessage);
  }

  const format =
    payload.format === 'cc' || payload.format === 'blitz'
      ? payload.format
      : undefined;

  return {
    deckId: typeof payload.deckId === 'string' ? payload.deckId : deckId,
    sourceUrl:
      typeof payload.sourceUrl === 'string' ? payload.sourceUrl : canonicalUrl,
    ...(typeof payload.name === 'string' ? { name: payload.name } : {}),
    ...(format ? { format } : {}),
    ...(typeof payload.heroName === 'string' ? { heroName: payload.heroName } : {}),
    ...(typeof payload.description === 'string'
      ? { description: payload.description }
      : {}),
    ...(typeof payload.heroImageUrl === 'string'
      ? { heroImageUrl: payload.heroImageUrl }
      : {}),
    needsTextExport: payload.needsTextExport !== false,
  };
}

/**
 * Resolves parsed Fabrary cards against the GoAgain FaB API in small batches,
 * preserving offline fallback cards when offline or missing.
 */
export async function resolveFabraryDeck(
  parsed: ParsedFabraryDeck,
  onProgress?: (done: number, total: number) => void,
): Promise<ResolvedDeckDraft> {
  const itemsToResolve: ParsedFabraryCard[] = [...parsed.cards];
  if (
    parsed.heroName &&
    !itemsToResolve.some((card) => card.section === 'hero')
  ) {
    itemsToResolve.unshift({
      name: parsed.heroName,
      pitch: null,
      quantity: 1,
      section: 'hero',
    });
  }

  const uniqueRequests = new Map<
    string,
    { name: string; pitch: PitchValue | null; section: ParsedFabrarySection }
  >();
  for (const item of itemsToResolve) {
    const key = `${normalizeCardName(item.name)}::${item.pitch ?? 'np'}::${item.section}`;
    if (!uniqueRequests.has(key)) {
      uniqueRequests.set(key, {
        name: item.name,
        pitch: item.pitch,
        section: item.section,
      });
    }
  }

  const queue = Array.from(uniqueRequests.entries());
  const total = queue.length;
  let completed = 0;
  onProgress?.(0, total);

  const resolvedByKey = new Map<string, { card: FabCard; isFallback: boolean }>();
  let cursor = 0;

  const runWorker = async () => {
    while (cursor < queue.length) {
      const current = queue[cursor];
      cursor += 1;
      if (!current) {
        continue;
      }

      const [key, req] = current;
      let matched: FabCard | null = null;

      try {
        const result = await searchCards({
          name: req.name,
          ...(req.pitch !== null ? { pitch: req.pitch } : {}),
          limit: 15,
        });
        matched = pickBestCardMatch(result.cards, req.name, req.pitch, req.section);
      } catch {
        matched = null;
      }

      if (matched) {
        resolvedByKey.set(key, { card: matched, isFallback: false });
      } else {
        resolvedByKey.set(key, {
          card: createFallbackCard(req.name, req.pitch, req.section),
          isFallback: true,
        });
      }

      completed += 1;
      onProgress?.(completed, total);
    }
  };

  const workerCount = Math.min(RESOLVE_CONCURRENCY, Math.max(1, total));
  await Promise.all(Array.from({ length: workerCount }, () => runWorker()));

  let hero: FabCard | null = null;
  const equipment: DeckCardEntry[] = [];
  const mainDeck: DeckCardEntry[] = [];
  const sideboard: DeckCardEntry[] = [];
  let unresolvedCount = 0;

  for (const item of itemsToResolve) {
    const key = `${normalizeCardName(item.name)}::${item.pitch ?? 'np'}::${item.section}`;
    const resolved = resolvedByKey.get(key);
    if (!resolved) {
      continue;
    }

    if (resolved.isFallback) {
      unresolvedCount += 1;
    }

    const card = resolved.card;
    if (item.section === 'hero') {
      if (!hero) {
        hero = card;
      }
      continue;
    }

    if (item.section === 'sideboard') {
      mergeDeckEntry(sideboard, card, item.quantity);
      continue;
    }

    if (item.section === 'equipment') {
      mergeDeckEntry(equipment, card, item.quantity);
      continue;
    }

    const inferred = inferCardDeckSection(card);
    if (inferred === 'hero' && !hero) {
      hero = card;
    } else if (inferred === 'equipment') {
      mergeDeckEntry(equipment, card, item.quantity);
    } else {
      mergeDeckEntry(mainDeck, card, item.quantity);
    }
  }

  const fallbackName = hero ? `${hero.name} (Fabrary)` : 'Deck Importado';
  return {
    name: parsed.name?.trim() || fallbackName,
    format: parsed.format ?? 'cc',
    hero,
    equipment,
    mainDeck,
    sideboard,
    ...(parsed.sourceUrl ? { sourceUrl: parsed.sourceUrl } : {}),
    unresolvedCount,
  };
}
