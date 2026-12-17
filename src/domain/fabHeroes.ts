import type { FabCard, FabFormat, HeroAge, PlayerSeat } from '../types/fab';
import { normalizeCardImageUrl } from '../utils/cardImage';

export interface CuratedHero {
  id: string;
  name: string;
  heroClass: string;
  health: number;
  formatTag: HeroAge;
  imageUrl: string;
  fallbackUrls?: readonly string[];
  isFeatured?: boolean;
}

export function getHeroFormatTag(format: FabFormat): HeroAge {
  return format === 'adult' ? 'Adult' : 'Young';
}

export function extractHeroBaseName(heroName: string): string {
  const beforeComma = heroName.trim().split(',')[0] ?? '';
  const firstWord = beforeComma.trim().split(/\s+/)[0] ?? '';
  return firstWord.toLowerCase();
}

export function mapFabCardToHero(card: FabCard): CuratedHero {
  const isYoung = card.types.some((type) => type.toLowerCase() === 'young');
  const artUrls = card.heroArtUrls && card.heroArtUrls.length > 0 ? card.heroArtUrls : [];
  const primary = artUrls[0] ?? normalizeCardImageUrl(card.imageUrl) ?? '';
  const fallbacks = artUrls.slice(1);

  return {
    id: card.id,
    name: card.name,
    heroClass: card.types
      .filter((t) => t !== 'Hero' && t !== 'Young' && t !== 'Adult')
      .slice(0, 2)
      .join(' '),
    health: card.health ?? (isYoung ? 20 : 40),
    formatTag: isYoung ? 'Young' : 'Adult',
    imageUrl: primary,
    ...(fallbacks.length > 0 ? { fallbackUrls: fallbacks } : {}),
    isFeatured: card.name.toLowerCase().startsWith('aurora'),
  };
}

/**
 * Curated offline-ready Flesh and Blood heroes with borderless full-art character banners
 * and verified live LSS/Fabmaster card fallbacks.
 */
export const CURATED_HEROES: readonly CuratedHero[] = [
  {
    id: 'aurora-young',
    name: 'Aurora',
    heroClass: 'Elemental Runeblade',
    health: 20,
    formatTag: 'Young',
    imageUrl: 'https://content.fabrary.net/hero-art/AUR001-og.webp',
    fallbackUrls: [
      'https://legendstory-production-s3-public.s3.amazonaws.com/media/cards/large/AUA001-RF.webp',
    ],
    isFeatured: true,
  },
  {
    id: 'aurora-legacy',
    name: 'Aurora, Legacy of Tempest',
    heroClass: 'Lightning Runeblade',
    health: 40,
    formatTag: 'Adult',
    imageUrl: 'https://content.fabrary.net/hero-art/OMN047-og.webp',
    fallbackUrls: [
      'https://legendstory-production-s3-public.s3.amazonaws.com/media/cards/large/OMN047.webp',
    ],
    isFeatured: true,
  },
  {
    id: 'aurora-emissary',
    name: 'Aurora, Emissary of Lightning',
    heroClass: 'Lightning Runeblade',
    health: 20,
    formatTag: 'Young',
    imageUrl: 'https://content.fabrary.net/hero-art/OMN048-og.webp',
    fallbackUrls: [
      'https://legendstory-production-s3-public.s3.amazonaws.com/media/cards/large/OMN048.webp',
    ],
    isFeatured: true,
  },
  {
    id: 'enigma-adult',
    name: 'Enigma, Ledger of Ancestry',
    heroClass: 'Mystic Illusionist',
    health: 40,
    formatTag: 'Adult',
    imageUrl: 'https://content.fabrary.net/hero-art/MST025-og.webp',
    fallbackUrls: ['https://storage.googleapis.com/fabmaster/cardfaces/promos/HER114.png'],
  },
  {
    id: 'enigma-young',
    name: 'Enigma',
    heroClass: 'Mystic Illusionist',
    health: 20,
    formatTag: 'Young',
    imageUrl: 'https://content.fabrary.net/hero-art/MST026-og.webp',
    fallbackUrls: ['https://storage.googleapis.com/fabmaster/cardfaces/2024-MST-ENG/EN/ENG001.png'],
  },
  {
    id: 'florian-adult',
    name: 'Florian, Rotwood Harbinger',
    heroClass: 'Earth Runeblade',
    health: 40,
    formatTag: 'Adult',
    imageUrl: 'https://content.fabrary.net/hero-art/ROS001-og.webp',
    fallbackUrls: ['https://storage.googleapis.com/fabmaster/cardfaces/promos/HER119.png'],
  },
  {
    id: 'florian-young',
    name: 'Florian',
    heroClass: 'Earth Runeblade',
    health: 20,
    formatTag: 'Young',
    imageUrl: 'https://content.fabrary.net/hero-art/ROS002-og.webp',
    fallbackUrls: [
      'https://legendstory-production-s3-public.s3.amazonaws.com/media/cards/large/FLR001-RF.webp',
    ],
  },
  {
    id: 'verdance-adult',
    name: 'Verdance, Thorn of the Rose',
    heroClass: 'Earth Wizard',
    health: 40,
    formatTag: 'Adult',
    imageUrl: 'https://content.fabrary.net/hero-art/ROS013-og.webp',
    fallbackUrls: ['https://storage.googleapis.com/fabmaster/cardfaces/promos/HER121.png'],
  },
  {
    id: 'oscilio-adult',
    name: 'Oscilio, Constella Intelligence',
    heroClass: 'Lightning Wizard',
    health: 36,
    formatTag: 'Adult',
    imageUrl: 'https://content.fabrary.net/hero-art/ROS019-og.webp',
    fallbackUrls: ['https://storage.googleapis.com/fabmaster/cardfaces/promos/HER122.png'],
  },
  {
    id: 'oscilio-young',
    name: 'Oscilio',
    heroClass: 'Lightning Wizard',
    health: 18,
    formatTag: 'Young',
    imageUrl: 'https://content.fabrary.net/hero-art/ROS020-og.webp',
    fallbackUrls: [
      'https://legendstory-production-s3-public.s3.amazonaws.com/media/cards/large/OSC001-RF.webp',
    ],
  },
  {
    id: 'dorinthea-adult',
    name: 'Dorinthea Ironsong',
    heroClass: 'Warrior',
    health: 40,
    formatTag: 'Adult',
    imageUrl: 'https://content.fabrary.net/hero-art/1HP138-og.webp',
    fallbackUrls: ['https://storage.googleapis.com/fabmaster/media/images/1HP138.width-450.png'],
  },
  {
    id: 'ira-adult',
    name: 'Ira, Scarlet Revenger',
    heroClass: 'Ninja',
    health: 40,
    formatTag: 'Adult',
    imageUrl: 'https://content.fabrary.net/hero-art/WIN040-og.webp',
    fallbackUrls: [
      'https://legendstory-production-s3-public.s3.amazonaws.com/media/cards/large/ASR001-RF.webp',
    ],
  },
  {
    id: 'nuu-adult',
    name: 'Nuu, Alluring Desire',
    heroClass: 'Mystic Assassin',
    health: 40,
    formatTag: 'Adult',
    imageUrl: 'https://content.fabrary.net/hero-art/MST001-og.webp',
    fallbackUrls: ['https://storage.googleapis.com/fabmaster/cardfaces/promos/HER113.png'],
  },
  {
    id: 'katsu-adult',
    name: 'Katsu, the Wanderer',
    heroClass: 'Ninja',
    health: 40,
    formatTag: 'Adult',
    imageUrl: 'https://content.fabrary.net/hero-art/1HP086-og.webp',
    fallbackUrls: ['https://storage.googleapis.com/fabmaster/media/images/1HP086.width-450.png'],
  },
  {
    id: 'bravo-adult',
    name: 'Bravo, Showstopper',
    heroClass: 'Guardian',
    health: 40,
    formatTag: 'Adult',
    imageUrl: 'https://content.fabrary.net/hero-art/1HP043-og.webp',
    fallbackUrls: ['https://storage.googleapis.com/fabmaster/media/images/1HP043.width-450.png'],
  },
  {
    id: 'bravo-young',
    name: 'Bravo',
    heroClass: 'Guardian',
    health: 20,
    formatTag: 'Young',
    imageUrl: 'https://content.fabrary.net/hero-art/1HP044-og.webp',
    fallbackUrls: ['https://storage.googleapis.com/fabmaster/media/images/1HP044.width-450.png'],
  },
  {
    id: 'kano-adult',
    name: 'Kano, Dracai of Aether',
    heroClass: 'Wizard',
    health: 30,
    formatTag: 'Adult',
    imageUrl: 'https://content.fabrary.net/hero-art/1HP301-og.webp',
    fallbackUrls: ['https://storage.googleapis.com/fabmaster/media/images/1HP301.width-450.png'],
  },
  {
    id: 'prism-young',
    name: 'Prism',
    heroClass: 'Light Illusionist',
    health: 20,
    formatTag: 'Young',
    imageUrl: 'https://content.fabrary.net/hero-art/MON002-og.webp',
    fallbackUrls: ['https://storage.googleapis.com/fabmaster/cardfaces/promos/HER034.png'],
  },
] as const;

export const DEFAULT_HEROES_BY_FORMAT: Record<
  FabFormat,
  Record<PlayerSeat, CuratedHero>
> = {
  young: {
    player: CURATED_HEROES[0] as CuratedHero,
    opponent: CURATED_HEROES[4] as CuratedHero,
  },
  adult: {
    player: CURATED_HEROES[1] as CuratedHero,
    opponent: CURATED_HEROES[3] as CuratedHero,
  },
};

export const DEFAULT_PLAYER_HERO: CuratedHero = DEFAULT_HEROES_BY_FORMAT.young.player;
export const DEFAULT_OPPONENT_HERO: CuratedHero = DEFAULT_HEROES_BY_FORMAT.young.opponent;

/**
 * Resolves the matching Adult or Young hero when switching table formats,
 * falling back to the format's default seat hero if no counterpart exists.
 */
export function findCounterpartHero(
  currentHeroName: string | undefined,
  targetFormat: FabFormat,
  seat: PlayerSeat,
  catalog: readonly CuratedHero[] = CURATED_HEROES,
): CuratedHero {
  const targetTag = getHeroFormatTag(targetFormat);
  const candidates = catalog.filter((hero) => hero.formatTag === targetTag);
  const pool =
    candidates.length > 0
      ? candidates
      : CURATED_HEROES.filter((hero) => hero.formatTag === targetTag);

  const normalizedName = currentHeroName?.trim().toLowerCase() ?? '';
  if (normalizedName) {
    const exactMatch = pool.find((hero) => hero.name.toLowerCase() === normalizedName);
    if (exactMatch) {
      return exactMatch;
    }

    const baseName = extractHeroBaseName(normalizedName);
    if (baseName) {
      const baseMatches = pool.filter((hero) => extractHeroBaseName(hero.name) === baseName);
      if (baseMatches.length > 0) {
        const preferred =
          baseMatches.find((hero) => hero.name.toLowerCase() === baseName) ??
          baseMatches.find((hero) => hero.isFeatured) ??
          baseMatches[0];
        if (preferred) {
          return preferred;
        }
      }
    }
  }

  return DEFAULT_HEROES_BY_FORMAT[targetFormat][seat];
}
