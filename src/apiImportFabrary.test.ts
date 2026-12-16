import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from '../api/import-fabrary';

describe('api/import-fabrary GET handler', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects missing or non-fabrary URLs with HTTP 400 to prevent SSRF', async () => {
    const reqInvalidHost = new Request(
      'https://app.local/api/import-fabrary?url=https://169.254.169.254/latest/meta-data',
      { headers: { 'x-forwarded-for': '10.0.0.1' } },
    );
    const res1 = await GET(reqInvalidHost);
    expect(res1.status).toBe(400);
    const body1 = (await res1.json()) as { ok: boolean };
    expect(body1.ok).toBe(false);

    const reqHttp = new Request(
      'https://app.local/api/import-fabrary?url=http://fabrary.net/decks/01J9ABC123XYZ',
      { headers: { 'x-forwarded-for': '10.0.0.2' } },
    );
    const res2 = await GET(reqHttp);
    expect(res2.status).toBe(400);
  });

  it('extracts og:title, og:description, format, heroName, and og:image with cache headers', async () => {
    const html = `
      <!doctype html>
      <html>
        <head>
          <meta property="og:title" content="Aurora Tempest &amp; Co - Fabrary" />
          <meta property="og:description" content="Classic Constructed Aurora, Legacy of Tempest deck by Atomica | Build and play Flesh and Blood decks on Fabrary" />
          <meta property="og:image" content="https://cdn.example.com/aurora.png" />
        </head>
      </html>
    `;

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(html, {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      }),
    );

    const req = new Request(
      'https://app.local/api/import-fabrary?url=https%3A%2F%2Ffabrary.net%2Fdecks%2F01J9ABC123XYZ%3Ftab%3Dcards',
      { headers: { 'x-forwarded-for': '10.0.0.3' } },
    );
    const res = await GET(req);

    expect(fetchSpy).toHaveBeenCalledWith(
      'https://fabrary.net/decks/01J9ABC123XYZ',
      expect.objectContaining({ method: 'GET' }),
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe(
      's-maxage=300, stale-while-revalidate=600',
    );

    const payload = (await res.json()) as Record<string, unknown>;
    expect(payload).toEqual({
      ok: true,
      deckId: '01J9ABC123XYZ',
      sourceUrl: 'https://fabrary.net/decks/01J9ABC123XYZ',
      name: 'Aurora Tempest & Co',
      format: 'cc',
      heroName: 'Aurora, Legacy of Tempest',
      description:
        'Classic Constructed Aurora, Legacy of Tempest deck by Atomica | Build and play Flesh and Blood decks on Fabrary',
      heroImageUrl: 'https://cdn.example.com/aurora.png',
      needsTextExport: true,
    });
  });

  it('enforces per-IP rate limiting of 20 requests per minute with Retry-After: 60', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () => new Response('<html></html>', { status: 200 }),
    );

    for (let i = 0; i < 20; i += 1) {
      const res = await GET(
        new Request(
          'https://app.local/api/import-fabrary?url=https://fabrary.net/decks/01J9ABC123XYZ',
          { headers: { 'x-forwarded-for': '203.0.113.99' } },
        ),
      );
      expect(res.status).toBe(200);
    }

    const blocked = await GET(
      new Request(
        'https://app.local/api/import-fabrary?url=https://fabrary.net/decks/01J9ABC123XYZ',
        { headers: { 'x-forwarded-for': '203.0.113.99' } },
      ),
    );
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('Retry-After')).toBe('60');
  });
});
