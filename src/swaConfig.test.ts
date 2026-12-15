import { describe, expect, it } from 'vitest';
import swaConfig from '../public/staticwebapp.config.json';

interface SwaRoute {
  route: string;
  headers?: Record<string, string>;
}

interface SwaConfig {
  navigationFallback: {
    rewrite: string;
    exclude: string[];
  };
  routes: SwaRoute[];
  mimeTypes?: Record<string, string>;
}

describe('Azure Static Web Apps PWA configuration', () => {
  const config: SwaConfig = swaConfig;

  it('configures SPA navigation fallback excluding static assets and PWA files', () => {
    expect(config.navigationFallback.rewrite).toBe('/index.html');
    expect(config.navigationFallback.exclude).toEqual(
      expect.arrayContaining([
        '/assets/*',
        '/*.js',
        '/*.css',
        '/sw.js',
        '/manifest.webmanifest',
      ]),
    );
  });

  it('enforces no-cache headers for service worker and web app manifest', () => {
    const swRoute = config.routes.find((entry) => entry.route === '/sw.js');
    const manifestRoute = config.routes.find(
      (entry) => entry.route === '/manifest.webmanifest',
    );

    expect(swRoute?.headers?.['Cache-Control']).toBe(
      'no-cache, no-store, must-revalidate',
    );
    expect(manifestRoute?.headers?.['Cache-Control']).toBe(
      'no-cache, no-store, must-revalidate',
    );
  });

  it('registers manifest MIME type', () => {
    expect(config.mimeTypes?.['.webmanifest']).toBe('application/manifest+json');
  });
});
