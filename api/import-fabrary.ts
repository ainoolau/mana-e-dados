const FABRARY_URL_REGEX =
  /^https:\/\/(?:www\.)?fabrary\.net\/decks\/([A-Za-z0-9_-]{6,64})(?:[/?#].*)?$/;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const FETCH_TIMEOUT_MS = 7_000;

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitBucket>();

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

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function extractMetaTag(html: string, propertyName: string): string | undefined {
  const escaped = propertyName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const forwardRegex = new RegExp(
    `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']*)["'][^>]*>`,
    'i',
  );
  const reverseRegex = new RegExp(
    `<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${escaped}["'][^>]*>`,
    'i',
  );

  const rawMatch = forwardRegex.exec(html)?.[1] ?? reverseRegex.exec(html)?.[1];
  if (!rawMatch) {
    return undefined;
  }

  const decoded = decodeHtmlEntities(rawMatch).trim();
  return decoded.length > 0 ? decoded : undefined;
}

function cleanDeckTitle(ogTitle: string | undefined): string | undefined {
  if (!ogTitle) {
    return undefined;
  }
  const cleaned = ogTitle
    .replace(/\s*[|\-–]\s*Fabrary\s*$/i, '')
    .trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

function parseMetaDescription(description: string | undefined): {
  format?: 'cc' | 'blitz';
  heroName?: string;
} {
  if (!description) {
    return {};
  }

  const head = description.split('|')[0]?.trim() ?? description.trim();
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

  const heroMatch = /^(.*?)\s+deck(?:list)?\s+by\b/i.exec(remainder);
  const rawHero = heroMatch?.[1]?.trim() ?? '';
  const heroName = rawHero.length > 0 ? rawHero : undefined;

  return {
    ...(format ? { format } : {}),
    ...(heroName ? { heroName } : {}),
  };
}

function validateFabraryUrl(rawUrl: string): { deckId: string; canonicalUrl: string } | null {
  const trimmed = rawUrl.trim();
  const match = FABRARY_URL_REGEX.exec(trimmed);
  if (!match?.[1]) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    const allowedHost =
      parsed.hostname === 'fabrary.net' || parsed.hostname === 'www.fabrary.net';
    if (
      parsed.protocol !== 'https:' ||
      !allowedHost ||
      parsed.username !== '' ||
      parsed.password !== '' ||
      parsed.port !== ''
    ) {
      return null;
    }

    return {
      deckId: match[1],
      canonicalUrl: `https://fabrary.net/decks/${match[1]}`,
    };
  } catch {
    return null;
  }
}

export async function GET(request: Request): Promise<Response> {
  const clientIp = getClientIp(request);
  if (!checkRateLimit(clientIp, Date.now())) {
    return jsonResponse(
      {
        ok: false,
        error: 'Muitas requisições para importação. Aguarde um minuto e tente novamente.',
      },
      429,
      { 'Retry-After': '60' },
    );
  }

  const requestUrl = new URL(request.url);
  const targetParam = requestUrl.searchParams.get('url') ?? '';
  const validated = validateFabraryUrl(targetParam);

  if (!validated) {
    return jsonResponse(
      {
        ok: false,
        error: 'URL inválida. Informe um link público no formato https://fabrary.net/decks/<id>.',
      },
      400,
    );
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const upstream = await fetch(validated.canonicalUrl, {
      method: 'GET',
      headers: {
        Accept: 'text/html,application/xhtml+xml',
        'User-Agent': 'ManaEDados-DeckImporter/1.0',
      },
      signal: controller.signal,
    });

    if (upstream.url) {
      const resolvedUrl = new URL(upstream.url);
      if (
        resolvedUrl.hostname !== 'fabrary.net' &&
        resolvedUrl.hostname !== 'www.fabrary.net'
      ) {
        return jsonResponse(
          { ok: false, error: 'Redirecionamento externo bloqueado por segurança.' },
          400,
        );
      }
    }

    if (!upstream.ok) {
      const message =
        upstream.status === 404 || upstream.status === 403
          ? 'Deck privado ou não encontrado no Fabrary. Cole a lista exportada (Export -> Text).'
          : `Fabrary retornou HTTP ${upstream.status}. Cole a lista exportada em texto.`;
      return jsonResponse(
        {
          ok: false,
          deckId: validated.deckId,
          sourceUrl: validated.canonicalUrl,
          needsTextExport: true,
          error: message,
        },
        upstream.status === 404 || upstream.status === 403 ? 404 : 502,
      );
    }

    const html = await upstream.text();
    const ogTitle = extractMetaTag(html, 'og:title');
    const description = extractMetaTag(html, 'og:description');
    const heroImageUrl = extractMetaTag(html, 'og:image');
    const name = cleanDeckTitle(ogTitle);
    const parsedMeta = parseMetaDescription(description);

    return jsonResponse(
      {
        ok: true,
        deckId: validated.deckId,
        sourceUrl: validated.canonicalUrl,
        ...(name ? { name } : {}),
        ...(parsedMeta.format ? { format: parsedMeta.format } : {}),
        ...(parsedMeta.heroName ? { heroName: parsedMeta.heroName } : {}),
        ...(description ? { description } : {}),
        ...(heroImageUrl ? { heroImageUrl } : {}),
        needsTextExport: true,
      },
      200,
      {
        'Cache-Control': 's-maxage=300, stale-while-revalidate=600',
      },
    );
  } catch (error) {
    const isAbort = error instanceof Error && error.name === 'AbortError';
    return jsonResponse(
      {
        ok: false,
        deckId: validated.deckId,
        sourceUrl: validated.canonicalUrl,
        needsTextExport: true,
        error: isAbort
          ? 'Tempo esgotado ao consultar o Fabrary. Cole a lista exportada em texto abaixo.'
          : 'Não foi possível consultar o Fabrary agora. Cole a lista exportada em texto.',
      },
      504,
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
