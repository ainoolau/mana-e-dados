import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST, resetCardPricesCacheForTests } from '../api/card-prices';

describe('api/card-prices POST handler', () => {
  beforeEach(() => {
    resetCardPricesCacheForTests();
    vi.stubEnv('JUSTTCG_API_KEY', '');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('rejects empty or invalid payloads with HTTP 400', async () => {
    const req = new Request('https://app.local/api/card-prices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '198.51.100.1',
      },
      body: JSON.stringify({ cards: [] }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = (await res.json()) as { ok: boolean };
    expect(body.ok).toBe(false);
  });

  it('returns configured: false gracefully when JUSTTCG_API_KEY is absent', async () => {
    const req = new Request('https://app.local/api/card-prices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '198.51.100.2',
      },
      body: JSON.stringify({
        cards: [{ key: 'arc lightning::1', name: 'Arc Lightning', pitch: 1 }],
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe(
      's-maxage=86400, stale-while-revalidate=3600',
    );
    const body = (await res.json()) as {
      ok: boolean;
      configured: boolean;
      prices: Record<string, number>;
    };
    expect(body.ok).toBe(true);
    expect(body.configured).toBe(false);
    expect(body.prices).toEqual({});
  });

  it('fetches live prices when configured and serves subsequent calls from 24h cache', async () => {
    vi.stubEnv('JUSTTCG_API_KEY', 'test-key-123');

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          data: [
            {
              name: 'Arc Lightning (Red)',
              variants: [{ price: 4.75 }, { price: 3.9 }],
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const makeReq = (ip: string) =>
      new Request('https://app.local/api/card-prices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': ip,
        },
        body: JSON.stringify({
          cards: [{ key: 'arc lightning::1', name: 'Arc Lightning', pitch: 1 }],
        }),
      });

    const firstRes = await POST(makeReq('198.51.100.3'));
    expect(firstRes.status).toBe(200);
    const firstBody = (await firstRes.json()) as {
      ok: boolean;
      configured: boolean;
      prices: Record<string, number>;
      fetchedCount: number;
      cachedCount: number;
    };
    expect(firstBody.ok).toBe(true);
    expect(firstBody.configured).toBe(true);
    expect(firstBody.prices['arc lightning::1']).toBe(3.9);
    expect(firstBody.fetchedCount).toBe(1);
    expect(firstBody.cachedCount).toBe(0);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // Second request hits 24h in-memory cache without calling upstream fetch again
    const secondRes = await POST(makeReq('198.51.100.4'));
    const secondBody = (await secondRes.json()) as {
      prices: Record<string, number>;
      fetchedCount: number;
      cachedCount: number;
    };
    expect(secondBody.prices['arc lightning::1']).toBe(3.9);
    expect(secondBody.cachedCount).toBe(1);
    expect(secondBody.fetchedCount).toBe(0);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('enforces per-IP rate limit of 30 requests per minute with HTTP 429', async () => {
    for (let i = 0; i < 30; i += 1) {
      const res = await POST(
        new Request('https://app.local/api/card-prices', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-forwarded-for': '198.51.100.99',
          },
          body: JSON.stringify({
            cards: [{ key: 'sink below::1', name: 'Sink Below', pitch: 1 }],
          }),
        }),
      );
      expect(res.status).toBe(200);
    }

    const blocked = await POST(
      new Request('https://app.local/api/card-prices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': '198.51.100.99',
        },
        body: JSON.stringify({
          cards: [{ key: 'sink below::1', name: 'Sink Below', pitch: 1 }],
        }),
      }),
    );
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('Retry-After')).toBe('60');
  });
});
