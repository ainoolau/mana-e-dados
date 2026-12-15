import type { FabCard } from '../types/fab';

export interface CuratedHero {
  id: string;
  name: string;
  heroClass: string;
  health: number;
  formatTag: 'CC' | 'Blitz';
  imageUrl: string;
  isFeatured?: boolean;
}

export function mapFabCardToHero(card: FabCard): CuratedHero {
  const isYoung = card.types.some((type) => type.toLowerCase() === 'young');
  return {
    id: card.id,
    name: card.name,
    heroClass: card.types
      .filter((t) => t !== 'Hero' && t !== 'Young' && t !== 'Adult')
      .slice(0, 2)
      .join(' '),
    health: card.health ?? (isYoung ? 20 : 40),
    formatTag: isYoung ? 'Blitz' : 'CC',
    imageUrl: card.imageUrl ?? '',
    isFeatured: card.name.toLowerCase().startsWith('aurora'),
  };
}

/**
 * Curated offline-ready Flesh and Blood heroes with official health values and card artwork.
 */
export const CURATED_HEROES: readonly CuratedHero[] = [
  {
    id: 'aurora-young',
    name: 'Aurora',
    heroClass: 'Elemental Runeblade',
    health: 20,
    formatTag: 'Blitz',
    imageUrl: 'https://d2wlb52bya4y8z.cloudfront.net/media/cards/large/AUA001-RF.webp',
    isFeatured: true,
  },
  {
    id: 'aurora-emissary',
    name: 'Aurora, Emissary of Lightning',
    heroClass: 'Lightning Runeblade',
    health: 20,
    formatTag: 'Blitz',
    imageUrl: 'https://legendstory-production-s3-public.s3.amazonaws.com/media/cards/large/OMN048.webp',
    isFeatured: true,
  },
  {
    id: 'enigma-adult',
    name: 'Enigma, Ledger of Ancestry',
    heroClass: 'Mystic Illusionist',
    health: 40,
    formatTag: 'CC',
    imageUrl: 'https://storage.googleapis.com/fabmaster/cardfaces/promos/HER114.png',
  },
  {
    id: 'enigma-young',
    name: 'Enigma',
    heroClass: 'Mystic Illusionist',
    health: 20,
    formatTag: 'Blitz',
    imageUrl: 'https://storage.googleapis.com/fabmaster/cardfaces/2024-MST-ENG/EN/ENG001.png',
  },
  {
    id: 'florian-adult',
    name: 'Florian, Rotwood Harbinger',
    heroClass: 'Earth Runeblade',
    health: 40,
    formatTag: 'CC',
    imageUrl: 'https://storage.googleapis.com/fabmaster/cardfaces/promos/HER119.png',
  },
  {
    id: 'florian-young',
    name: 'Florian',
    heroClass: 'Earth Runeblade',
    health: 20,
    formatTag: 'Blitz',
    imageUrl: 'https://d2wlb52bya4y8z.cloudfront.net/media/cards/large/FLR001-RF.webp',
  },
  {
    id: 'verdance-adult',
    name: 'Verdance, Thorn of the Rose',
    heroClass: 'Earth Wizard',
    health: 40,
    formatTag: 'CC',
    imageUrl: 'https://storage.googleapis.com/fabmaster/cardfaces/promos/HER121.png',
  },
  {
    id: 'oscilio-adult',
    name: 'Oscilio, Constella Intelligence',
    heroClass: 'Lightning Wizard',
    health: 36,
    formatTag: 'CC',
    imageUrl: 'https://storage.googleapis.com/fabmaster/cardfaces/promos/HER122.png',
  },
  {
    id: 'oscilio-young',
    name: 'Oscilio',
    heroClass: 'Lightning Wizard',
    health: 18,
    formatTag: 'Blitz',
    imageUrl: 'https://d2wlb52bya4y8z.cloudfront.net/media/cards/large/OSC001-RF.webp',
  },
  {
    id: 'dorinthea-adult',
    name: 'Dorinthea Ironsong',
    heroClass: 'Warrior',
    health: 40,
    formatTag: 'CC',
    imageUrl: 'https://storage.googleapis.com/fabmaster/media/images/1HP138.width-450.png',
  },
  {
    id: 'ira-adult',
    name: 'Ira, Scarlet Revenger',
    heroClass: 'Ninja',
    health: 40,
    formatTag: 'CC',
    imageUrl: 'https://d2wlb52bya4y8z.cloudfront.net/media/cards/large/ASR001-RF.webp',
  },
  {
    id: 'nuu-adult',
    name: 'Nuu, Alluring Desire',
    heroClass: 'Mystic Assassin',
    health: 40,
    formatTag: 'CC',
    imageUrl: 'https://storage.googleapis.com/fabmaster/cardfaces/promos/HER113.png',
  },
  {
    id: 'katsu-adult',
    name: 'Katsu, the Wanderer',
    heroClass: 'Ninja',
    health: 40,
    formatTag: 'CC',
    imageUrl: 'https://storage.googleapis.com/fabmaster/media/images/1HP086.width-450.png',
  },
  {
    id: 'bravo-adult',
    name: 'Bravo',
    heroClass: 'Guardian',
    health: 20,
    formatTag: 'Blitz',
    imageUrl: 'https://storage.googleapis.com/fabmaster/media/images/1HP044.width-450.png',
  },
  {
    id: 'kano-adult',
    name: 'Kano, Dracai of Aether',
    heroClass: 'Wizard',
    health: 30,
    formatTag: 'CC',
    imageUrl: 'https://storage.googleapis.com/fabmaster/media/images/1HP301.width-450.png',
  },
  {
    id: 'prism-young',
    name: 'Prism',
    heroClass: 'Light Illusionist',
    health: 20,
    formatTag: 'Blitz',
    imageUrl: 'https://storage.googleapis.com/fabmaster/cardfaces/promos/HER034.png',
  },
] as const;

export const DEFAULT_PLAYER_HERO: CuratedHero = CURATED_HEROES[0] as CuratedHero;
export const DEFAULT_OPPONENT_HERO: CuratedHero = CURATED_HEROES[2] as CuratedHero;
