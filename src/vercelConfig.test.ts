import { describe, expect, it } from 'vitest';
import vercelConfig from '../vercel.json';

interface HeaderRule {
  source: string;
  headers: Array<{ key: string; value: string }>;
}

interface RewriteRule {
  source: string;
  destination: string;
}

interface VercelConfig {
  framework: string;
  outputDirectory: string;
  headers: HeaderRule[];
  rewrites: RewriteRule[];
}

describe('Vercel PWA deployment configuration', () => {
  const config: VercelConfig = vercelConfig;

  it('targets Vite output directory dist', () => {
    expect(config.framework).toBe('vite');
    expect(config.outputDirectory).toBe('dist');
  });

  it('enforces no-cache headers for service worker and manifest', () => {
    const swRule = config.headers.find((entry) => entry.source === '/sw.js');
    const manifestRule = config.headers.find(
      (entry) => entry.source === '/manifest.webmanifest',
    );

    expect(swRule?.headers).toContainEqual({
      key: 'Cache-Control',
      value: 'no-cache, no-store, must-revalidate',
    });
    expect(manifestRule?.headers).toContainEqual({
      key: 'Cache-Control',
      value: 'no-cache, no-store, must-revalidate',
    });
    expect(manifestRule?.headers).toContainEqual({
      key: 'Content-Type',
      value: 'application/manifest+json; charset=utf-8',
    });
  });

  it('configures SPA rewrite fallback to /index.html excluding api routes', () => {
    expect(config.rewrites).toHaveLength(1);
    const rewrite = config.rewrites[0];
    expect(rewrite?.destination).toBe('/index.html');
    expect(rewrite?.source).toContain('api/');

    const pattern = new RegExp(`^${rewrite?.source ?? ''}$`);
    expect(pattern.test('/api/import-fabrary')).toBe(false);
    expect(pattern.test('/privacidade.html')).toBe(false);
    expect(pattern.test('/decks/123')).toBe(true);
  });

  it('sets strict security headers on all routes', () => {
    const globalRule = config.headers.find((entry) => entry.source === '/(.*)');
    expect(globalRule?.headers).toContainEqual({ key: 'X-Content-Type-Options', value: 'nosniff' });
    expect(globalRule?.headers).toContainEqual({ key: 'X-Frame-Options', value: 'DENY' });
    expect(globalRule?.headers).toContainEqual({
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=()',
    });
  });
});
