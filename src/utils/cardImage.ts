const DEAD_CLOUDFRONT_PREFIX = 'https://d2wlb52bya4y8z.cloudfront.net/';
const LIVE_LSS_S3_PREFIX = 'https://legendstory-production-s3-public.s3.amazonaws.com/';
const FABRARY_HERO_ART_BASE = 'https://content.fabrary.net/hero-art/';

const PROMO_ID_PREFIXES = ['HER', 'LGS', 'JDG', 'FAB', 'GEM', 'WIN', 'LSS'] as const;

/**
 * Rewrites retired LSS CloudFront card URLs to the live S3 bucket and validates HTTPS URLs.
 */
export function normalizeCardImageUrl(rawUrl?: string | null): string | undefined {
  if (typeof rawUrl !== 'string') return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith(DEAD_CLOUDFRONT_PREFIX)) {
    return `${LIVE_LSS_S3_PREFIX}${trimmed.slice(DEAD_CLOUDFRONT_PREFIX.length)}`;
  }

  return trimmed;
}

function isPromoPrintingId(printingId: string): boolean {
  const upper = printingId.trim().toUpperCase();
  return PROMO_ID_PREFIXES.some((prefix) => upper.startsWith(prefix));
}

/**
 * Builds an ordered list of hero artwork URLs prioritizing borderless full-art character banners
 * (Fabrary hero-art CDN) followed by Marvel/Full-Art and standard card printings as fallbacks.
 */
export function buildHeroFullArtUrls(
  printingIds: readonly string[],
  cardImageUrls: readonly string[],
): string[] {
  const uniqueIds: string[] = [];
  const seenIds = new Set<string>();

  for (const rawId of printingIds) {
    const clean = rawId.trim().toUpperCase();
    if (!clean || !/^[A-Z0-9]+$/.test(clean) || seenIds.has(clean)) continue;
    seenIds.add(clean);
    uniqueIds.push(clean);
  }

  const prioritizedIds = [
    ...uniqueIds.filter((id) => !isPromoPrintingId(id)),
    ...uniqueIds.filter((id) => isPromoPrintingId(id)),
  ].slice(0, 4);

  const candidates: string[] = [];
  const seenUrls = new Set<string>();
  const pushUrl = (url?: string) => {
    const normalized = normalizeCardImageUrl(url);
    if (!normalized || seenUrls.has(normalized)) return;
    seenUrls.add(normalized);
    candidates.push(normalized);
  };

  for (const id of prioritizedIds) {
    pushUrl(`${FABRARY_HERO_ART_BASE}${id}-og.webp`);
  }

  for (const cardUrl of cardImageUrls) {
    pushUrl(cardUrl);
  }

  return candidates;
}
