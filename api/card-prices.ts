const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const PRICE_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CARDS_PER_REQUEST = 100;
const FETCH_TIMEOUT_MS = 7_000;
const JUSTTCG_CARDS_URL = 'https://api.justtcg.com/v1/cards';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

interface CachedPrice {
  usd: number;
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
  condition?: unknown;
}

interface JustTcgCardResult {
  name?: unknown;
  variants?: unknown;
}

const rateLimitStore = new Map<string, RateLimitBucket>();
const priceCache = new Map<string, CachedPrice>();

const PITCH_COLOR_TOKENS: Record<1 | 2 | 3, string> = {
  1: 'red',
  2: 'yellow',
  3: 'blue',
};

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

function readCachedPrice(key: string, now: number): number | null {
  const cached = priceCache.get(key);
  if (!cached) return null;
  if (cached.expiresAt <= now) {
    priceCache.delete(key);
    return null;
  }
  return cached.usd;
}

function writeCachedPrice(key: string, usd: number, now: number): void {
  if (priceCache.size > 2000) {
    for (const [entryKey, entry] of priceCache.entries()) {
      if (entry.expiresAt <= now) {
        priceCache.delete(entryKey);
      }
    }
  }
  priceCache.set(key, {
    usd: Math.round(usd * 100) / 100,
    expiresAt: now + PRICE_CACHE_TTL_MS,
  });
}

function parseCardItems(rawBody: unknown): CardPriceQueryItem[] | null {
  if (!rawBody || typeof rawBody !== 'object') return null;
  const candidate = (rawBody as { cards?: unknown }).cards;
  if (!Array.isArray(candidate) || candidate.length === 0 || candidate.length > MAX_CARDS_PER_REQUEST) {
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

function extractBestPriceUsd(
  results: JustTcgCardResult[],
  targetName: string,
  pitch: 1 | 2 | 3 | null | undefined,
): number | null {
  const normalizedName = targetName.trim().toLowerCase();
  const pitchToken = pitch ? PITCH_COLOR_TOKENS[pitch] : null;

  const scored = results
    .filter((entry) => typeof entry.name === 'string')
    .map((entry) => {
      const entryName = (entry.name as string).toLowerCase();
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
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const query = card.pitch ? `${card.name} (${PITCH_COLOR_TOKENS[card.pitch]})` : card.name;
    const url = new URL(JUSTTCG_CARDS_URL);
    url.searchParams.set('game', 'flesh-and-blood-tcg');
    url.searchParams.set('q', query);
    url.searchParams.set('limit', '5');

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as { data?: unknown };
    const results = Array.isArray(payload.data) ? (payload.data as JustTcgCardResult[]) : [];
    return extractBestPriceUsd(results, card.name, card.pitch);
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Resets in-memory rate limit and price cache maps (used in Vitest unit tests).
 */
export function resetCardPricesCacheForTests(): void {
  rateLimitStore.clear();
  priceCache.clear();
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
    const cachedUsd = readCachedPrice(card.key, now);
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

  if (!apiKey) {
    return jsonResponse(
      {
        ok: true,
        configured: false,
        prices,
        cachedCount,
        fetchedCount: 0,
        updatedAt,
        message:
          'Integração automática TCGplayer (JUSTTCG_API_KEY) não configurada neste servidor. Edite os preços em US$ manualmente ou use os atalhos LigaFAB e TCGplayer.',
      },
      200,
      cacheHeaders,
    );
  }

  let fetchedCount = 0;
  // Query up to 25 uncached cards per invocation to respect serverless time budgets.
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
