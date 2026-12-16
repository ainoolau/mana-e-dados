const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const PRICE_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CARDS_PER_REQUEST = 100;
const FETCH_TIMEOUT_MS = 7_000;
const JUSTTCG_CARDS_URL = 'https://api.justtcg.com/v1/cards';
const GO_AGAIN_CARDS_URL = 'https://api.goagain.dev/v1/cards';
const TCGCSV_FAB_BASE_URL = 'https://tcgcsv.com/tcgplayer/62';
const TCGCSV_USER_AGENT = 'GrimorioFaB/1.0 (+https://mana-e-dados.vercel.app)';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

interface CachedEntry<T> {
  value: T;
  expiresAt: number;
}

export interface CardPriceQueryItem {
  key: string;
  name: string;
  pitch?: 1 | 2 | 3 | null;
}

interface JustTcgVariant {
  price?: unknown;
  avgPrice?: unknown;
}

interface JustTcgCardResult {
  name?: unknown;
  variants?: unknown;
}

interface TcgCsvGroup {
  groupId: number;
  name: string;
  abbreviation: string;
}

interface TcgCsvPriceInfo {
  price: number;
  isNormal: boolean;
}

interface TcgCsvProductInfo {
  productId: number;
  name: string;
  cleanName: string;
}

interface GoAgainCardInfo {
  productIds: number[];
  setCodes: string[];
}

const rateLimitStore = new Map<string, RateLimitBucket>();
const priceCache = new Map<string, CachedEntry<number>>();
let groupsCache: CachedEntry<TcgCsvGroup[]> | null = null;
const groupPricesCache = new Map<number, CachedEntry<Map<number, TcgCsvPriceInfo>>>();
const groupProductsCache = new Map<number, CachedEntry<TcgCsvProductInfo[]>>();

const PITCH_COLOR_TOKENS: Record<1 | 2 | 3, string> = {
  1: 'red',
  2: 'yellow',
  3: 'blue',
};

const SET_CODE_NAME_PATTERNS: Record<string, string[]> = {
  SEA: ['high seas'],
  HNT: ['the hunted'],
  AST: ['armory deck: aurora', '1st strike'],
  AUA: ['armory deck: aurora'],
  AVS: ['armory deck: legends viserai'],
  APS: ['armory deck: legends prism'],
  SBA: ['silver age'],
  MPG: ['mastery pack guardian'],
  SMP: ['smash palace'],
  AJV: ['armory deck: jarl'],
  AGB: ['armory deck: gravy bones'],
  AMX: ['armory deck: maxx nitro'],
  AIR: ['armory deck: ira'],
  ASR: ['armory deck: ira'],
  APL: ['armory deck: pleiades'],
  ARH: ['armory deck: rhinar'],
  AAK: ['armory deck: arakni'],
  ABT: ['armory deck: boltyn'],
  AKO: ['armory deck: kayo'],
  HVY: ['heavy hitters'],
  MST: ['part the mistveil'],
  OUT: ['outsiders'],
  '1HP': ['historic pack 1'],
};

const SPECIAL_VARIANT_TOKENS = [
  'treasure',
  'marvel',
  'cold foil',
  'extended art',
  'alternate art',
  'promo',
  'fabled',
];

function readServerEnv(name: string): string | undefined {
  const maybeProcess = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  const value = maybeProcess?.env?.[name]?.trim();
  return value && value.length > 0 ? value : undefined;
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const firstIp = forwarded.split(',')[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

function checkRateLimit(clientIp: string, now: number): boolean {
  if (rateLimitStore.size > 500) {
    for (const [key, bucket] of rateLimitStore.entries()) {
      if (bucket.resetAt <= now) {
        rateLimitStore.delete(key);
      }
    }
  }

  const existing = rateLimitStore.get(clientIp);
  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(clientIp, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return true;
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }

  existing.count += 1;
  return true;
}

function readCached<K, V>(map: Map<K, CachedEntry<V>>, key: K, now: number): V | null {
  const cached = map.get(key);
  if (!cached) return null;
  if (cached.expiresAt <= now) {
    map.delete(key);
    return null;
  }
  return cached.value;
}

function writeCachedPrice(key: string, usd: number, now: number): void {
  if (priceCache.size > 2500) {
    for (const [entryKey, entry] of priceCache.entries()) {
      if (entry.expiresAt <= now) {
        priceCache.delete(entryKey);
      }
    }
  }
  priceCache.set(key, {
    value: Math.round(usd * 100) / 100,
    expiresAt: now + PRICE_CACHE_TTL_MS,
  });
}

function parseCardItems(rawBody: unknown): CardPriceQueryItem[] | null {
  if (!rawBody || typeof rawBody !== 'object') return null;
  const candidate = (rawBody as { cards?: unknown }).cards;
  if (
    !Array.isArray(candidate) ||
    candidate.length === 0 ||
    candidate.length > MAX_CARDS_PER_REQUEST
  ) {
    return null;
  }

  const deduped = new Map<string, CardPriceQueryItem>();

  for (const item of candidate) {
    if (!item || typeof item !== 'object') return null;
    const rawKey = (item as { key?: unknown }).key;
    const rawName = (item as { name?: unknown }).name;
    const rawPitch = (item as { pitch?: unknown }).pitch;

    if (typeof rawKey !== 'string' || typeof rawName !== 'string') return null;
    const key = rawKey.trim();
    const name = rawName.trim();
    if (!key || key.length > 160 || !name || name.length > 140) return null;

    let pitch: 1 | 2 | 3 | null = null;
    if (rawPitch === 1 || rawPitch === 2 || rawPitch === 3) {
      pitch = rawPitch;
    } else if (rawPitch !== null && rawPitch !== undefined) {
      return null;
    }

    if (!deduped.has(key)) {
      deduped.set(key, { key, name, pitch });
    }
  }

  return Array.from(deduped.values());
}

function normalizeName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ');
}

async function fetchJsonWithTimeout<T>(
  url: string,
  headers: Record<string, string>,
): Promise<T | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  const runNext = async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      const item = items[index];
      if (item !== undefined) {
        results[index] = await worker(item);
      }
    }
  };

  const count = Math.min(limit, Math.max(1, items.length));
  await Promise.all(Array.from({ length: count }, () => runNext()));
  return results;
}

function extractBestJustTcgPriceUsd(
  results: JustTcgCardResult[],
  targetName: string,
  pitch: 1 | 2 | 3 | null | undefined,
): number | null {
  const normalizedName = normalizeName(targetName);
  const pitchToken = pitch ? PITCH_COLOR_TOKENS[pitch] : null;

  const scored = results
    .filter((entry) => typeof entry.name === 'string')
    .map((entry) => {
      const entryName = normalizeName(entry.name as string);
      let score = 0;
      if (entryName === normalizedName) score += 4;
      else if (entryName.startsWith(normalizedName)) score += 3;
      else if (entryName.includes(normalizedName)) score += 2;
      if (pitchToken && entryName.includes(`(${pitchToken})`)) score += 3;
      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  for (const { entry } of scored) {
    if (!Array.isArray(entry.variants)) continue;
    const prices: number[] = [];
    for (const rawVariant of entry.variants) {
      if (!rawVariant || typeof rawVariant !== 'object') continue;
      const variant = rawVariant as JustTcgVariant;
      const candidatePrice =
        typeof variant.price === 'number'
          ? variant.price
          : typeof variant.avgPrice === 'number'
            ? variant.avgPrice
            : null;
      if (candidatePrice !== null && Number.isFinite(candidatePrice) && candidatePrice > 0) {
        prices.push(candidatePrice);
      }
    }
    if (prices.length > 0) {
      return Math.round(Math.min(...prices) * 100) / 100;
    }
  }

  return null;
}

async function fetchJustTcgCardPrice(
  card: CardPriceQueryItem,
  apiKey: string,
): Promise<number | null> {
  const query = card.pitch ? `${card.name} (${PITCH_COLOR_TOKENS[card.pitch]})` : card.name;
  const url = new URL(JUSTTCG_CARDS_URL);
  url.searchParams.set('game', 'flesh-and-blood-tcg');
  url.searchParams.set('q', query);
  url.searchParams.set('limit', '5');

  const payload = await fetchJsonWithTimeout<{ data?: unknown }>(url.toString(), {
    'X-API-Key': apiKey,
    Accept: 'application/json',
  });
  const results = Array.isArray(payload?.data) ? (payload.data as JustTcgCardResult[]) : [];
  return extractBestJustTcgPriceUsd(results, card.name, card.pitch);
}

async function loadTcgCsvGroups(now: number): Promise<TcgCsvGroup[]> {
  if (groupsCache && groupsCache.expiresAt > now) {
    return groupsCache.value;
  }

  const payload = await fetchJsonWithTimeout<{ results?: unknown }>(
    `${TCGCSV_FAB_BASE_URL}/groups`,
    { Accept: 'application/json', 'User-Agent': TCGCSV_USER_AGENT },
  );

  const groups: TcgCsvGroup[] = [];
  if (Array.isArray(payload?.results)) {
    for (const item of payload.results) {
      if (!item || typeof item !== 'object') continue;
      const row = item as { groupId?: unknown; name?: unknown; abbreviation?: unknown };
      if (typeof row.groupId === 'number' && typeof row.name === 'string') {
        groups.push({
          groupId: row.groupId,
          name: row.name,
          abbreviation: typeof row.abbreviation === 'string' ? row.abbreviation.trim() : '',
        });
      }
    }
  }

  if (groups.length > 0) {
    groupsCache = { value: groups, expiresAt: now + PRICE_CACHE_TTL_MS };
  }
  return groups;
}

function resolveGroupIdsForSetCode(setCode: string, groups: TcgCsvGroup[]): number[] {
  const upper = setCode.trim().toUpperCase();
  if (!upper) return [];

  const matched = new Set<number>();
  for (const group of groups) {
    if (group.abbreviation.toUpperCase() === upper) {
      matched.add(group.groupId);
    }
  }

  const patterns = SET_CODE_NAME_PATTERNS[upper];
  if (patterns) {
    for (const group of groups) {
      const lowerName = group.name.toLowerCase();
      if (patterns.some((pattern) => lowerName.includes(pattern))) {
        matched.add(group.groupId);
      }
    }
  }

  return Array.from(matched);
}

async function fetchGoAgainCardInfo(card: CardPriceQueryItem): Promise<GoAgainCardInfo> {
  const url = new URL(GO_AGAIN_CARDS_URL);
  url.searchParams.set('name', card.name);
  if (card.pitch) {
    url.searchParams.set('pitch', String(card.pitch));
  }
  url.searchParams.set('limit', '10');

  const payload = await fetchJsonWithTimeout<{ data?: unknown }>(url.toString(), {
    Accept: 'application/json',
  });
  if (!Array.isArray(payload?.data)) {
    return { productIds: [], setCodes: [] };
  }

  const targetName = normalizeName(card.name);
  const candidates = payload.data.filter(
    (entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === 'object'),
  );

  const matchedCard =
    candidates.find((entry) => {
      const entryName = typeof entry.name === 'string' ? normalizeName(entry.name) : '';
      const rawPitch = entry.pitch;
      const entryPitch =
        typeof rawPitch === 'number'
          ? rawPitch
          : typeof rawPitch === 'string' && /^[123]$/.test(rawPitch.trim())
            ? Number(rawPitch.trim())
            : null;
      return entryName === targetName && (card.pitch === null || card.pitch === undefined || entryPitch === card.pitch);
    }) ??
    candidates.find(
      (entry) => typeof entry.name === 'string' && normalizeName(entry.name) === targetName,
    );

  if (!matchedCard || !Array.isArray(matchedCard.printings)) {
    return { productIds: [], setCodes: [] };
  }

  const productIds = new Set<number>();
  const setCodes = new Set<string>();

  for (const rawPrinting of matchedCard.printings) {
    if (!rawPrinting || typeof rawPrinting !== 'object') continue;
    const printing = rawPrinting as { set_id?: unknown; tcgplayer_product_id?: unknown };
    if (typeof printing.set_id === 'string' && printing.set_id.trim()) {
      setCodes.add(printing.set_id.trim().toUpperCase());
    }
    const rawPid = printing.tcgplayer_product_id;
    const parsedPid =
      typeof rawPid === 'number'
        ? rawPid
        : typeof rawPid === 'string' && /^\d+$/.test(rawPid.trim())
          ? Number.parseInt(rawPid.trim(), 10)
          : null;
    if (parsedPid !== null && parsedPid > 0) {
      productIds.add(parsedPid);
    }
  }

  return {
    productIds: Array.from(productIds),
    setCodes: Array.from(setCodes),
  };
}

async function loadTcgCsvGroupPrices(
  groupId: number,
  now: number,
): Promise<Map<number, TcgCsvPriceInfo>> {
  const cached = readCached(groupPricesCache, groupId, now);
  if (cached) return cached;

  const payload = await fetchJsonWithTimeout<{ results?: unknown }>(
    `${TCGCSV_FAB_BASE_URL}/${groupId}/prices`,
    { Accept: 'application/json', 'User-Agent': TCGCSV_USER_AGENT },
  );

  const map = new Map<number, TcgCsvPriceInfo>();
  if (Array.isArray(payload?.results)) {
    for (const item of payload.results) {
      if (!item || typeof item !== 'object') continue;
      const row = item as {
        productId?: unknown;
        marketPrice?: unknown;
        midPrice?: unknown;
        lowPrice?: unknown;
        subTypeName?: unknown;
      };
      if (typeof row.productId !== 'number') continue;

      const candidate =
        typeof row.marketPrice === 'number' && row.marketPrice > 0
          ? row.marketPrice
          : typeof row.midPrice === 'number' && row.midPrice > 0
            ? row.midPrice
            : typeof row.lowPrice === 'number' && row.lowPrice > 0
              ? row.lowPrice
              : null;

      if (candidate === null || !Number.isFinite(candidate)) continue;

      const isNormal =
        typeof row.subTypeName === 'string' && row.subTypeName.trim().toLowerCase() === 'normal';
      const existing = map.get(row.productId);
      if (
        !existing ||
        (isNormal && !existing.isNormal) ||
        (isNormal === existing.isNormal && candidate < existing.price)
      ) {
        map.set(row.productId, { price: candidate, isNormal });
      }
    }
  }

  if (map.size > 0) {
    groupPricesCache.set(groupId, { value: map, expiresAt: now + PRICE_CACHE_TTL_MS });
  }
  return map;
}

async function loadTcgCsvGroupProducts(
  groupId: number,
  now: number,
): Promise<TcgCsvProductInfo[]> {
  const cached = readCached(groupProductsCache, groupId, now);
  if (cached) return cached;

  const payload = await fetchJsonWithTimeout<{ results?: unknown }>(
    `${TCGCSV_FAB_BASE_URL}/${groupId}/products`,
    { Accept: 'application/json', 'User-Agent': TCGCSV_USER_AGENT },
  );

  const products: TcgCsvProductInfo[] = [];
  if (Array.isArray(payload?.results)) {
    for (const item of payload.results) {
      if (!item || typeof item !== 'object') continue;
      const row = item as { productId?: unknown; name?: unknown; cleanName?: unknown };
      if (typeof row.productId === 'number' && typeof row.name === 'string') {
        products.push({
          productId: row.productId,
          name: row.name,
          cleanName: typeof row.cleanName === 'string' ? row.cleanName : row.name,
        });
      }
    }
  }

  if (products.length > 0) {
    groupProductsCache.set(groupId, { value: products, expiresAt: now + PRICE_CACHE_TTL_MS });
  }
  return products;
}

function matchProductByNameAndPitch(
  products: TcgCsvProductInfo[],
  targetName: string,
  pitch: 1 | 2 | 3 | null | undefined,
): number[] {
  const normalizedTarget = normalizeName(targetName);
  const pitchColor = pitch ? PITCH_COLOR_TOKENS[pitch] : null;
  const exactPitchName = pitchColor ? `${normalizedTarget} (${pitchColor})` : null;

  const standardIds: number[] = [];
  const fallbackIds: number[] = [];

  for (const product of products) {
    const lowerName = normalizeName(product.name);
    const lowerClean = normalizeName(product.cleanName);

    const isSpecial = SPECIAL_VARIANT_TOKENS.some((token) => lowerName.includes(token));
    const matchesExactName = lowerName === normalizedTarget || lowerClean === normalizedTarget;
    const matchesExactPitch =
      exactPitchName !== null &&
      (lowerName === exactPitchName || lowerName.startsWith(`${exactPitchName} `));

    if (pitchColor) {
      const otherColors = (['red', 'yellow', 'blue'] as const).filter((c) => c !== pitchColor);
      if (otherColors.some((c) => lowerName.includes(`(${c})`))) {
        continue;
      }
    }

    if (matchesExactPitch || matchesExactName) {
      if (isSpecial) {
        fallbackIds.push(product.productId);
      } else {
        standardIds.push(product.productId);
      }
    }
  }

  return standardIds.length > 0 ? standardIds : fallbackIds;
}

function pickBestPriceFromIds(
  productIds: number[],
  combinedPrices: Map<number, TcgCsvPriceInfo>,
): number | null {
  const normalPrices: number[] = [];
  const anyPrices: number[] = [];

  for (const pid of productIds) {
    const info = combinedPrices.get(pid);
    if (!info) continue;
    anyPrices.push(info.price);
    if (info.isNormal) {
      normalPrices.push(info.price);
    }
  }

  const pool = normalPrices.length > 0 ? normalPrices : anyPrices;
  if (pool.length === 0) return null;
  return Math.round(Math.min(...pool) * 100) / 100;
}

async function fetchTcgCsvPrices(
  cards: CardPriceQueryItem[],
  now: number,
): Promise<Map<string, number>> {
  const resolvedPrices = new Map<string, number>();
  const groups = await loadTcgCsvGroups(now);
  if (groups.length === 0) return resolvedPrices;

  const cardInfos = await runWithConcurrency(cards, 8, async (card) => ({
    card,
    info: await fetchGoAgainCardInfo(card),
  }));

  const cardGroupIds = new Map<string, number[]>();
  const allGroupIds = new Set<number>();

  for (const { card, info } of cardInfos) {
    const gids = new Set<number>();
    for (const setCode of info.setCodes) {
      for (const gid of resolveGroupIdsForSetCode(setCode, groups)) {
        gids.add(gid);
        allGroupIds.add(gid);
      }
    }
    cardGroupIds.set(card.key, Array.from(gids));
  }

  const groupIdsToFetch = Array.from(allGroupIds).slice(0, 45);
  const priceMaps = await runWithConcurrency(groupIdsToFetch, 10, (gid) =>
    loadTcgCsvGroupPrices(gid, now),
  );

  const combinedPrices = new Map<number, TcgCsvPriceInfo>();
  for (const map of priceMaps) {
    for (const [pid, info] of map.entries()) {
      const existing = combinedPrices.get(pid);
      if (
        !existing ||
        (info.isNormal && !existing.isNormal) ||
        (info.isNormal === existing.isNormal && info.price < existing.price)
      ) {
        combinedPrices.set(pid, info);
      }
    }
  }

  // Tier 1: Direct TCGplayer product ID matching
  const unresolved: Array<{ card: CardPriceQueryItem; groupIds: number[] }> = [];
  for (const { card, info } of cardInfos) {
    const directPrice = pickBestPriceFromIds(info.productIds, combinedPrices);
    if (directPrice !== null && directPrice > 0) {
      resolvedPrices.set(card.key, directPrice);
    } else {
      unresolved.push({ card, groupIds: cardGroupIds.get(card.key) ?? [] });
    }
  }

  // Tier 2: Name + Pitch matching against TCGCSV group products for cards without tcgplayer_product_id
  if (unresolved.length > 0) {
    const productGroupIds = new Set<number>();
    for (const entry of unresolved) {
      for (const gid of entry.groupIds) {
        productGroupIds.add(gid);
      }
    }

    const gidsForProducts = Array.from(productGroupIds).slice(0, 20);
    const productEntries = await runWithConcurrency(gidsForProducts, 8, async (gid) => ({
      gid,
      products: await loadTcgCsvGroupProducts(gid, now),
    }));
    const productsByGroup = new Map<number, TcgCsvProductInfo[]>(
      productEntries.map((entry) => [entry.gid, entry.products]),
    );

    for (const { card, groupIds } of unresolved) {
      const matchedProductIds: number[] = [];
      for (const gid of groupIds) {
        const products = productsByGroup.get(gid) ?? [];
        matchedProductIds.push(...matchProductByNameAndPitch(products, card.name, card.pitch));
      }
      const fallbackPrice = pickBestPriceFromIds(matchedProductIds, combinedPrices);
      if (fallbackPrice !== null && fallbackPrice > 0) {
        resolvedPrices.set(card.key, fallbackPrice);
      }
    }
  }

  return resolvedPrices;
}

/**
 * Resets in-memory rate limit and price cache maps (used in Vitest unit tests).
 */
export function resetCardPricesCacheForTests(): void {
  rateLimitStore.clear();
  priceCache.clear();
  groupsCache = null;
  groupPricesCache.clear();
  groupProductsCache.clear();
}

export async function POST(request: Request): Promise<Response> {
  const now = Date.now();
  const clientIp = getClientIp(request);

  if (!checkRateLimit(clientIp, now)) {
    return jsonResponse(
      {
        ok: false,
        error: 'Muitas consultas de preço. Aguarde um minuto e tente novamente.',
      },
      429,
      { 'Retry-After': '60' },
    );
  }

  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > 64_000) {
    return jsonResponse(
      { ok: false, error: 'Payload excede o limite permitido para consulta de preços.' },
      413,
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = await request.json();
  } catch {
    return jsonResponse(
      { ok: false, error: 'Corpo JSON inválido para consulta de preços.' },
      400,
    );
  }

  const cards = parseCardItems(parsedBody);
  if (!cards) {
    return jsonResponse(
      {
        ok: false,
        error: `Informe entre 1 e ${MAX_CARDS_PER_REQUEST} cartas válidas para consultar preços.`,
      },
      400,
    );
  }

  const prices: Record<string, number> = {};
  const uncached: CardPriceQueryItem[] = [];
  let cachedCount = 0;

  for (const card of cards) {
    const cachedUsd = readCached(priceCache, card.key, now);
    if (cachedUsd !== null) {
      prices[card.key] = cachedUsd;
      cachedCount += 1;
    } else {
      uncached.push(card);
    }
  }

  const apiKey = readServerEnv('JUSTTCG_API_KEY');
  const updatedAt = new Date(now).toISOString();
  const cacheHeaders = {
    'Cache-Control': 's-maxage=86400, stale-while-revalidate=3600',
  };

  let fetchedCount = 0;

  if (uncached.length > 0) {
    if (apiKey) {
      const batch = uncached.slice(0, 25);
      const results = await Promise.all(
        batch.map(async (card) => ({
          key: card.key,
          usd: await fetchJustTcgCardPrice(card, apiKey),
        })),
      );

      for (const result of results) {
        if (result.usd !== null && result.usd > 0) {
          writeCachedPrice(result.key, result.usd, now);
          prices[result.key] = result.usd;
          fetchedCount += 1;
        }
      }
    } else {
      const tcgCsvPrices = await fetchTcgCsvPrices(uncached, now);
      for (const [key, usd] of tcgCsvPrices.entries()) {
        if (usd > 0) {
          writeCachedPrice(key, usd, now);
          prices[key] = usd;
          fetchedCount += 1;
        }
      }
    }
  }

  return jsonResponse(
    {
      ok: true,
      configured: true,
      prices,
      cachedCount,
      fetchedCount,
      updatedAt,
    },
    200,
    cacheHeaders,
  );
}
