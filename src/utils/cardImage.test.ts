import { describe, expect, it } from 'vitest';
import { buildHeroFullArtUrls, normalizeCardImageUrl } from './cardImage';

describe('cardImage helpers', () => {
  it('rewrites retired CloudFront URLs to the live LSS S3 bucket', () => {
    expect(
      normalizeCardImageUrl('https://d2wlb52bya4y8z.cloudfront.net/media/cards/large/AUA001-RF.webp'),
    ).toBe('https://legendstory-production-s3-public.s3.amazonaws.com/media/cards/large/AUA001-RF.webp');
    expect(normalizeCardImageUrl('https://storage.googleapis.com/fabmaster/promos/HER114.png')).toBe(
      'https://storage.googleapis.com/fabmaster/promos/HER114.png',
    );
    expect(normalizeCardImageUrl('')).toBeUndefined();
  });

  it('builds prioritized borderless full-art hero URLs ahead of normalized card fallbacks', () => {
    const urls = buildHeroFullArtUrls(
      ['HER120', 'AST001', 'ROS007'],
      [
        'https://d2wlb52bya4y8z.cloudfront.net/media/cards/large/AST001.webp',
        'https://storage.googleapis.com/fabmaster/cardfaces/promos/HER120.png',
      ],
    );

    expect(urls[0]).toBe('https://content.fabrary.net/hero-art/AST001-og.webp');
    expect(urls[1]).toBe('https://content.fabrary.net/hero-art/ROS007-og.webp');
    expect(urls[2]).toBe('https://content.fabrary.net/hero-art/HER120-og.webp');
    expect(urls[3]).toBe(
      'https://legendstory-production-s3-public.s3.amazonaws.com/media/cards/large/AST001.webp',
    );
    expect(urls[4]).toBe('https://storage.googleapis.com/fabmaster/cardfaces/promos/HER120.png');
  });
});
