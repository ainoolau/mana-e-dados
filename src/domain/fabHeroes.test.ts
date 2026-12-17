import { describe, expect, it } from 'vitest';
import {
  CURATED_HEROES,
  DEFAULT_HEROES_BY_FORMAT,
  extractHeroBaseName,
  findCounterpartHero,
  getHeroFormatTag,
} from './fabHeroes';

describe('fabHeroes domain', () => {
  it('maps table formats to Adult and Young hero tags', () => {
    expect(getHeroFormatTag('adult')).toBe('Adult');
    expect(getHeroFormatTag('young')).toBe('Young');
  });

  it('extracts hero base name consistently across Adult and Young titles', () => {
    expect(extractHeroBaseName('Aurora')).toBe('aurora');
    expect(extractHeroBaseName('Aurora, Legacy of Tempest')).toBe('aurora');
    expect(extractHeroBaseName('Oscilio, Constella Intelligence')).toBe('oscilio');
    expect(extractHeroBaseName('Dorinthea Ironsong')).toBe('dorinthea');
  });

  it('keeps default heroes coherent with their format and official health', () => {
    expect(DEFAULT_HEROES_BY_FORMAT.young.player.formatTag).toBe('Young');
    expect(DEFAULT_HEROES_BY_FORMAT.young.opponent.formatTag).toBe('Young');
    expect(DEFAULT_HEROES_BY_FORMAT.adult.player.formatTag).toBe('Adult');
    expect(DEFAULT_HEROES_BY_FORMAT.adult.opponent.formatTag).toBe('Adult');
  });

  it('switches heroes to their matching Adult or Young counterpart preserving official health', () => {
    const oscilioAdult = findCounterpartHero('Oscilio', 'adult', 'player', CURATED_HEROES);
    expect(oscilioAdult.name).toBe('Oscilio, Constella Intelligence');
    expect(oscilioAdult.health).toBe(36);
    expect(oscilioAdult.formatTag).toBe('Adult');

    const oscilioYoung = findCounterpartHero(
      'Oscilio, Constella Intelligence',
      'young',
      'player',
      CURATED_HEROES,
    );
    expect(oscilioYoung.name).toBe('Oscilio');
    expect(oscilioYoung.health).toBe(18);
    expect(oscilioYoung.formatTag).toBe('Young');

    const bravoAdult = findCounterpartHero('Bravo', 'adult', 'opponent', CURATED_HEROES);
    expect(bravoAdult.name).toBe('Bravo, Showstopper');
    expect(bravoAdult.health).toBe(40);
  });

  it('falls back to the format default hero when no counterpart exists', () => {
    const fallbackYoung = findCounterpartHero(
      'Kano, Dracai of Aether',
      'young',
      'opponent',
      CURATED_HEROES,
    );
    expect(fallbackYoung.name).toBe(DEFAULT_HEROES_BY_FORMAT.young.opponent.name);
    expect(fallbackYoung.formatTag).toBe('Young');
  });
});
