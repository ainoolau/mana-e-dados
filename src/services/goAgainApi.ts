import { get, set } from 'idb-keyval';
import type { CardLegality, FabCard, PitchValue } from '../types/fab';
import {
  buildCardImageFallbacks,
  buildHeroFullArtUrls,
  normalizeCardImageUrl,
} from '../utils/cardImage';

export interface CardSearchQuery {
  name?: string;
  cardClass?: string;
  cardType?: string;
  pitch?: PitchValue | '';
  legalIn?: CardLegality | '';
  offset?: number;
  limit?: number;
}

export interface CardSearchResult {
  cards: FabCard[];
  total: number;
  fromCache: boolean;
  offlineFallback: boolean;
}

export const GO_AGAIN_CARDS_ENDPOINT = 'https://api.goagain.dev/v1/cards';
export const CARD_CATALOG_CACHE_KEY = 'fab-cards-catalog-v3';
export const ALL_HEROES_CACHE_KEY = 'fab-all-heroes-v3';
const HERO_CACHE_TTL_MS = 1000 * 60 * 60 * 24;

export interface CachedHeroesPayload {
  fetchedAt: number;
  heroes: FabCard[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(record: Record<string, unknown>, keys: string[]): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed.length > 0) {
        return trimmed;
      }
    }
  }
  return null;
}

function readText(record: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed.length > 0) {
        return trimmed;
      }
    }
  }
  return '';
}

function readNullableInt(record: Record<string, unknown>, keys: string[]): number | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return Math.trunc(value);
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (/^-?\d+$/.test(trimmed)) {
        return Number.parseInt(trimmed, 10);
      }
    }
  }
  return null;
}

function readPitch(record: Record<string, unknown>): PitchValue | null {
  const value = record.pitch;
  if (value === 1 || value === 2 || value === 3) {
    return value;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '1') return 1;
    if (trimmed === '2') return 2;
    if (trimmed === '3') return 3;
  }
  return null;
}

function readStringList(record: Record<string, unknown>, arrayKeys: string[], fallbackKey?: string): string[] {
  for (const key of arrayKeys) {
    const value = record[key];
    if (Array.isArray(value)) {
      return value
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
    }
  }

  if (fallbackKey) {
    const fallbackValue = readString(record, [fallbackKey]);
    if (fallbackValue) {
      return [fallbackValue];
    }
  }

  return [];
}

function readImageUrl(record: Record<string, unknown>): string | undefined {
  const direct = normalizeCardImageUrl(readString(record, ['imageUrl', 'image_url', 'image']));
  if (direct) {
    return direct;
  }

  const printings = record.printings;
  if (Array.isArray(printings)) {
    for (const item of printings) {
      if (isRecord(item)) {
        const printingUrl = normalizeCardImageUrl(
          readString(item, ['image_url', 'imageUrl', 'image']),
        );
        if (printingUrl) {
          return printingUrl;
        }
      }
    }
  }

  return undefined;
}

function readCardImageFallbacks(
  record: Record<string, unknown>,
  primaryUrl?: string,
): string[] | undefined {
  const direct = record.imageFallbacks;
  if (Array.isArray(direct)) {
    const normalized = direct
      .filter((item): item is string => typeof item === 'string')
      .map((item) => normalizeCardImageUrl(item))
      .filter((item): item is string => Boolean(item));
    if (normalized.length > 0) return normalized;
  }

  const printings = record.printings;
  if (!Array.isArray(printings)) return undefined;

  const printingIds: string[] = [];
  const cardUrls: string[] = [];
  for (const item of printings) {
    if (!isRecord(item)) continue;
    const pid = readString(item, ['id']);
    if (pid) printingIds.push(pid);
    const img = normalizeCardImageUrl(readString(item, ['image_url', 'imageUrl', 'image']));
    if (img) cardUrls.push(img);
  }

  const fallbacks = buildCardImageFallbacks(printingIds, cardUrls, primaryUrl);
  return fallbacks.length > 0 ? fallbacks : undefined;
}

function readHeroArtUrls(record: Record<string, unknown>, types: string[]): string[] | undefined {
  const isHero = types.some((t) => t.trim().toLowerCase() === 'hero');
  if (!isHero) return undefined;

  const directList = record.heroArtUrls;
  if (Array.isArray(directList)) {
    const normalized = directList
      .filter((item): item is string => typeof item === 'string')
      .map((item) => normalizeCardImageUrl(item))
      .filter((item): item is string => Boolean(item));
    if (normalized.length > 0) return normalized;
  }

  const printings = record.printings;
  if (!Array.isArray(printings)) return undefined;

  const printingIds: string[] = [];
  const marvelCardUrls: string[] = [];
  const standardCardUrls: string[] = [];

  for (const item of printings) {
    if (!isRecord(item)) continue;
    const printingId = readString(item, ['id']);
    if (printingId) printingIds.push(printingId);

    const img = normalizeCardImageUrl(readString(item, ['image_url', 'imageUrl', 'image']));
    if (!img) continue;

    const rarity = readString(item, ['rarity'])?.toUpperCase();
    const artVars = Array.isArray(item.art_variations)
      ? item.art_variations.map((v) => String(v).toUpperCase())
      : [];
    const isFullOrMarvel = rarity === 'V' || artVars.includes('FA') || artVars.includes('EA');

    if (isFullOrMarvel) {
      marvelCardUrls.push(img);
    } else {
      standardCardUrls.push(img);
    }
  }

  const urls = buildHeroFullArtUrls(printingIds, [...marvelCardUrls, ...standardCardUrls]);
  return urls.length > 0 ? urls : undefined;
}

function readTcgplayerUrl(record: Record<string, unknown>): string | undefined {
  const direct = readString(record, ['tcgplayerUrl', 'tcgplayer_url']);
  if (direct) {
    return direct;
  }

  const printings = record.printings;
  if (Array.isArray(printings)) {
    for (const item of printings) {
      if (isRecord(item)) {
        const printingUrl = readString(item, ['tcgplayer_url', 'tcgplayerUrl']);
        if (printingUrl) {
          return printingUrl;
        }
      }
    }
  }

  return undefined;
}

function normalizeLegalityCode(raw: string): CardLegality | null {
  const normalized = raw.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (normalized === 'cc' || normalized === 'classic_constructed') {
    return 'cc';
  }
  if (normalized === 'blitz') {
    return 'blitz';
  }
  if (normalized === 'll' || normalized === 'living_legend') {
    return 'll';
  }
  return null;
}

function readLegalities(record: Record<string, unknown>): CardLegality[] {
  const collected = new Set<CardLegality>();

  if (record.cc_legal === true) {
    collected.add('cc');
  }
  if (record.blitz_legal === true) {
    collected.add('blitz');
  }
  if (record.ll_legal === true) {
    collected.add('ll');
  }

  const raw = record.legalities ?? record.legal_in;

  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string') {
        const code = normalizeLegalityCode(item);
        if (code) {
          collected.add(code);
        }
      }
    }
    return Array.from(collected);
  }

  if (isRecord(raw)) {
    for (const [key, flag] of Object.entries(raw)) {
      const code = normalizeLegalityCode(key);
      if (!code) {
        continue;
      }

      const isLegal =
        flag === true ||
        (typeof flag === 'string' && flag.trim().toLowerCase() === 'legal');

      if (isLegal) {
        collected.add(code);
      }
    }
  }

  return Array.from(collected);
}

/**
 * Normalizes a single unknown card object into a strict FabCard, or null if invalid.
 */
export function normalizeFabCard(raw: unknown): FabCard | null {
  if (!isRecord(raw)) {
    return null;
  }

  const name = readString(raw, ['name', 'card_name']);
  if (!name) {
    return null;
  }

  const pitch = readPitch(raw);
  const rawId = readString(raw, ['id', 'unique_id', 'card_id', 'slug']);
  const id = rawId ?? `${name.toLowerCase().replace(/\s+/g, '-')}-${pitch ?? 'np'}`;

  const types = readStringList(raw, ['types'], 'type');
  const explicitClasses = readStringList(raw, ['classes'], 'class');
  const classes = explicitClasses.length > 0 ? explicitClasses : types;
  const rulesText = readText(raw, [
    'rulesText',
    'functional_text_plain',
    'functional_text',
    'functionalText',
    'text',
  ]);
  const imageUrl = readImageUrl(raw);
  const imageFallbacks = readCardImageFallbacks(raw, imageUrl);
  const heroArtUrls = readHeroArtUrls(raw, types);
  const tcgplayerUrl = readTcgplayerUrl(raw);
  const health = readNullableInt(raw, ['health']);

  return {
    id,
    name,
    pitch,
    cost: readNullableInt(raw, ['cost']),
    power: readNullableInt(raw, ['power']),
    defense: readNullableInt(raw, ['defense']),
    ...(health !== null ? { health } : {}),
    classes,
    types,
    rulesText,
    legalities: readLegalities(raw),
    imageUrl,
    ...(imageFallbacks ? { imageFallbacks } : {}),
    ...(heroArtUrls ? { heroArtUrls } : {}),
    ...(tcgplayerUrl ? { tcgplayerUrl } : {}),
  };
}

/**
 * Normalizes an unknown GoAgain API payload (array, { data }, or { cards }) into FabCard[].
 */
export function normalizeGoAgainPayload(payload: unknown): FabCard[] {
  let rawItems: unknown[] = [];

  if (Array.isArray(payload)) {
    rawItems = payload;
  } else if (isRecord(payload)) {
    if (Array.isArray(payload.data)) {
      rawItems = payload.data;
    } else if (Array.isArray(payload.cards)) {
      rawItems = payload.cards;
    }
  }

  const normalized: FabCard[] = [];
  for (const item of rawItems) {
    const card = normalizeFabCard(item);
    if (card) {
      normalized.push(card);
    }
  }
  return normalized;
}

/**
 * Builds the GoAgain API request URL with normalized query parameters.
 */
export function buildGoAgainUrl(query: CardSearchQuery): string {
  const url = new URL(GO_AGAIN_CARDS_ENDPOINT);
  const name = query.name?.trim();
  const cardClass = query.cardClass?.trim();
  const cardType = query.cardType?.trim();

  if (name) {
    url.searchParams.set('name', name);
  }
  if (cardClass) {
    url.searchParams.set('class', cardClass);
  }
  if (cardType) {
    url.searchParams.set('type', cardType);
  }
  if (query.pitch === 1 || query.pitch === 2 || query.pitch === 3) {
    url.searchParams.set('pitch', String(query.pitch));
  }
  if (query.legalIn) {
    url.searchParams.set('legal_in', query.legalIn);
  }
  if (typeof query.limit === 'number' && query.limit > 0) {
    url.searchParams.set('limit', String(query.limit));
  }
  if (typeof query.offset === 'number' && query.offset > 0) {
    url.searchParams.set('offset', String(query.offset));
  }

  return url.toString();
}

/**
 * Builds a deterministic cache key for IndexedDB query caching.
 */
export function buildQueryCacheKey(query: CardSearchQuery): string {
  const normalized = {
    name: query.name?.trim().toLowerCase() ?? '',
    cardClass: query.cardClass?.trim().toLowerCase() ?? '',
    cardType: query.cardType?.trim().toLowerCase() ?? '',
    pitch: query.pitch === 1 || query.pitch === 2 || query.pitch === 3 ? String(query.pitch) : '',
    legalIn: query.legalIn ?? '',
    offset: query.offset ?? 0,
  };
  return `fab-cards-query-v3:${JSON.stringify(normalized)}`;
}

/**
 * Filters a local card catalog using the same criteria as GoAgain API queries.
 */
export function filterCatalogLocally(catalog: FabCard[], query: CardSearchQuery): FabCard[] {
  const nameFilter = query.name?.trim().toLowerCase() ?? '';
  const classFilter = query.cardClass?.trim().toLowerCase() ?? '';
  const typeFilter = query.cardType?.trim().toLowerCase() ?? '';
  const pitchFilter = query.pitch === 1 || query.pitch === 2 || query.pitch === 3 ? query.pitch : null;
  const legalFilter = query.legalIn || null;

  return catalog.filter((card) => {
    if (nameFilter && !card.name.toLowerCase().includes(nameFilter)) {
      return false;
    }
    if (
      classFilter &&
      !card.classes.some((item) => item.trim().toLowerCase() === classFilter)
    ) {
      return false;
    }
    if (
      typeFilter &&
      !card.types.some((item) => item.trim().toLowerCase() === typeFilter)
    ) {
      return false;
    }
    if (pitchFilter !== null && card.pitch !== pitchFilter) {
      return false;
    }
    if (legalFilter && !card.legalities.includes(legalFilter)) {
      return false;
    }
    return true;
  });
}

async function safeIdbGet<T>(key: string): Promise<T | undefined> {
  try {
    return await get<T>(key);
  } catch {
    return undefined;
  }
}

async function safeIdbSet(key: string, value: unknown): Promise<void> {
  try {
    await set(key, value);
  } catch {
    // Ignore IndexedDB quota or availability errors to keep search operational.
  }
}

async function mergeIntoCatalogCache(incomingCards: FabCard[]): Promise<void> {
  if (incomingCards.length === 0) {
    return;
  }

  const existing = await safeIdbGet<unknown>(CARD_CATALOG_CACHE_KEY);
  const byId = new Map<string, FabCard>();

  if (Array.isArray(existing)) {
    for (const rawCard of existing) {
      const normalized = normalizeFabCard(rawCard);
      if (normalized) {
        byId.set(normalized.id, normalized);
      }
    }
  }

  for (const card of incomingCards) {
    byId.set(card.id, card);
  }

  await safeIdbSet(CARD_CATALOG_CACHE_KEY, Array.from(byId.values()));
}

/**
 * Queries GoAgain FaB API with IndexedDB query & catalog offline fallback.
 */
export async function searchCards(
  query: CardSearchQuery,
  signal?: AbortSignal,
): Promise<CardSearchResult> {
  const requestUrl = buildGoAgainUrl(query);
  const queryKey = buildQueryCacheKey(query);

  try {
    const response = await fetch(requestUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const payload: unknown = await response.json();
    const cards = normalizeGoAgainPayload(payload);
    const total =
      isRecord(payload) && typeof payload.total === 'number' && payload.total >= cards.length
        ? payload.total
        : cards.length;

    await safeIdbSet(queryKey, cards);
    await mergeIntoCatalogCache(cards);

    return {
      cards,
      total,
      fromCache: false,
      offlineFallback: false,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }

    const cachedQueryRaw = await safeIdbGet<unknown>(queryKey);
    if (Array.isArray(cachedQueryRaw)) {
      const cachedCards = normalizeGoAgainPayload(cachedQueryRaw);
      return {
        cards: cachedCards,
        total: cachedCards.length,
        fromCache: true,
        offlineFallback: true,
      };
    }

    const catalogRaw = await safeIdbGet<unknown>(CARD_CATALOG_CACHE_KEY);
    if (Array.isArray(catalogRaw) && catalogRaw.length > 0) {
      const catalog = normalizeGoAgainPayload(catalogRaw);
      const filtered = filterCatalogLocally(catalog, query);
      return {
        cards: filtered,
        total: filtered.length,
        fromCache: true,
        offlineFallback: true,
      };
    }

    return {
      cards: [],
      total: 0,
      fromCache: false,
      offlineFallback: true,
    };
  }
}

/**
 * Fetches every released Flesh and Blood hero card from GoAgain API (paginated automatically)
 * with 24h IndexedDB caching so new heroes appear automatically after set releases.
 */
export async function fetchAllHeroes(signal?: AbortSignal): Promise<{
  heroes: FabCard[];
  fromCache: boolean;
}> {
  const cached = await safeIdbGet<CachedHeroesPayload>(ALL_HEROES_CACHE_KEY);
  if (
    cached &&
    Array.isArray(cached.heroes) &&
    cached.heroes.length > 0 &&
    Date.now() - cached.fetchedAt < HERO_CACHE_TTL_MS
  ) {
    return { heroes: cached.heroes, fromCache: true };
  }

  try {
    const collected = new Map<string, FabCard>();
    const pageLimit = 100;
    let offset = 0;
    let total = pageLimit;

    while (offset < total && offset < 600) {
      const url = new URL(GO_AGAIN_CARDS_ENDPOINT);
      url.searchParams.set('type', 'Hero');
      url.searchParams.set('limit', String(pageLimit));
      url.searchParams.set('offset', String(offset));

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal,
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const payload: unknown = await response.json();
      const pageCards = normalizeGoAgainPayload(payload);
      for (const card of pageCards) {
        if (card.imageUrl || (card.heroArtUrls && card.heroArtUrls.length > 0)) {
          collected.set(card.id, card);
        }
      }

      if (isRecord(payload) && typeof payload.total === 'number' && payload.total > 0) {
        total = payload.total;
      } else if (pageCards.length < pageLimit) {
        break;
      }
      offset += pageLimit;
    }

    const heroes = Array.from(collected.values()).sort((a, b) => {
      const aAurora = a.name.toLowerCase().startsWith('aurora') ? 0 : 1;
      const bAurora = b.name.toLowerCase().startsWith('aurora') ? 0 : 1;
      if (aAurora !== bAurora) return aAurora - bAurora;
      return a.name.localeCompare(b.name, 'en');
    });

    if (heroes.length > 0) {
      await safeIdbSet(ALL_HEROES_CACHE_KEY, {
        fetchedAt: Date.now(),
        heroes,
      } satisfies CachedHeroesPayload);
      return { heroes, fromCache: false };
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
  }

  if (cached && Array.isArray(cached.heroes) && cached.heroes.length > 0) {
    return { heroes: cached.heroes, fromCache: true };
  }

  return { heroes: [], fromCache: false };
}
