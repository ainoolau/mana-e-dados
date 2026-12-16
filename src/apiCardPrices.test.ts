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

  it('fetches keyless TCGplayer prices via GoAgain + TCGCSV (including product-name fallback) and caches for 24h', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();

      if (url.endsWith('/62/groups')) {
        return new Response(
          JSON.stringify({
            results: [
              { groupId: 23540, name: 'Rosetta', abbreviation: 'ROS' },
              { groupId: 24416, name: 'Armory Deck: Legends Viserai', abbreviation: '' },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (url.includes('api.goagain.dev') && url.includes('Arc+Lightning')) {
        return new Response(
          JSON.stringify({
            data: [
              {
                name: 'Arc Lightning',
                pitch: '2',
                printings: [{ set_id: 'ROS', tcgplayer_product_id: '561200' }],
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (url.includes('api.goagain.dev') && url.includes('Helm+of+the+Arknight')) {
        return new Response(
          JSON.stringify({
            data: [
              {
                name: 'Helm of the Arknight',
                pitch: '',
                printings: [{ set_id: 'AVS', tcgplayer_product_id: null }],
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (url.endsWith('/62/23540/prices')) {
        return new Response(
          JSON.stringify({
            results: [
              { productId: 561200, subTypeName: 'Normal', marketPrice: 2.5 },
              { productId: 561200, subTypeName: 'Rainbow Foil', marketPrice: 6.1 },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (url.endsWith('/62/24416/prices')) {
        return new Response(
          JSON.stringify({
            results: [{ productId: 640001, subTypeName: 'Normal', marketPrice: 24.66 }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (url.endsWith('/62/24416/products')) {
        return new Response(
          JSON.stringify({
            results: [
              {
                productId: 640001,
                name: 'Helm of the Arknight',
                cleanName: 'Helm of the Arknight',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      return new Response(JSON.stringify({ results: [], data: [] }), { status: 200 });
    });

    const req = new Request('https://app.local/api/card-prices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '198.51.100.2',
      },
      body: JSON.stringify({
        cards: [
          { key: 'arc lightning::2', name: 'Arc Lightning', pitch: 2 },
          { key: 'helm of the arknight::np', name: 'Helm of the Arknight', pitch: null },
        ],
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
      fetchedCount: number;
      cachedCount: number;
    };
    expect(body.ok).toBe(true);
    expect(body.configured).toBe(true);
    expect(body.prices['arc lightning::2']).toBe(2.5);
    expect(body.prices['helm of the arknight::np']).toBe(24.66);
    expect(body.fetchedCount).toBe(2);
    expect(body.cachedCount).toBe(0);

    const callsAfterFirst = fetchSpy.mock.calls.length;

    // Second request serves both cards from 24h in-memory cache without upstream fetches
    const secondRes = await POST(
      new Request('https://app.local/api/card-prices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': '198.51.100.22',
        },
        body: JSON.stringify({
          cards: [
            { key: 'arc lightning::2', name: 'Arc Lightning', pitch: 2 },
            { key: 'helm of the arknight::np', name: 'Helm of the Arknight', pitch: null },
          ],
        }),
      }),
    );
    const secondBody = (await secondRes.json()) as {
      prices: Record<string, number>;
      cachedCount: number;
      fetchedCount: number;
    };
    expect(secondBody.prices['arc lightning::2']).toBe(2.5);
    expect(secondBody.prices['helm of the arknight::np']).toBe(24.66);
    expect(secondBody.cachedCount).toBe(2);
    expect(secondBody.fetchedCount).toBe(0);
    expect(fetchSpy).toHaveBeenCalledTimes(callsAfterFirst);
  });

  it('uses JustTCG when JUSTTCG_API_KEY is configured and serves subsequent calls from 24h cache', async () => {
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
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ results: [], data: [] }), { status: 200 }),
    );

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

  it('rejects oversized request payloads with HTTP 413', async () => {
    const oversized = await POST(
      new Request('https://app.local/api/card-prices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'content-length': '128000',
          'x-forwarded-for': '198.51.100.55',
        },
        body: JSON.stringify({
          cards: [{ key: 'sink below::1', name: 'Sink Below', pitch: 1 }],
        }),
      }),
    );
    expect(oversized.status).toBe(413);
  });
});
