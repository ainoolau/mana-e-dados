export type FabFormat = 'cc' | 'blitz' | 'custom';

export type MatchStatus = 'setup' | 'playing' | 'finished';

export type MatchFinishReason = 'life-zero' | 'concede' | 'time-draw' | 'agreed-draw';

export type PitchValue = 1 | 2 | 3;

export type CardLegality = 'cc' | 'blitz' | 'll';

export type PlayerSeat = 'opponent' | 'player';

export interface PlayerTableState {
  life: number;
  startingLife: number;
  floatingPitch: number;
  actionPoints: number;
  turnDamage: number;
  heroName?: string;
  heroImageUrl?: string;
  heroArtFallbacks?: string[];
}

export interface LifeHistoryEntry {
  id: string;
  timestamp: string;
  seat: PlayerSeat;
  delta: number;
  opponentLife: number;
  playerLife: number;
  turnNumber: number;
  activeSeat: PlayerSeat;
}

export interface TurnLogEntry {
  turnNumber: number;
  seat: PlayerSeat;
  durationSeconds: number;
  endedAt: string;
}

export interface FabCard {
  id: string;
  name: string;
  pitch: PitchValue | null;
  cost: number | null;
  power: number | null;
  defense: number | null;
  health?: number | null;
  classes: string[];
  types: string[];
  rulesText: string;
  legalities: CardLegality[];
  imageUrl?: string;
  imageFallbacks?: string[];
  heroArtUrls?: string[];
  tcgplayerUrl?: string;
}

export interface DeckCardEntry {
  card: FabCard;
  quantity: number;
}

export type DeckSection = 'hero' | 'equipment' | 'mainDeck' | 'sideboard';

export interface CollectionItem {
  card: FabCard;
  ownedQuantity: number;
  updatedAt: string;
}

export interface FabDeck {
  id: string;
  name: string;
  format: 'cc' | 'blitz';
  hero: FabCard | null;
  equipment: DeckCardEntry[];
  mainDeck: DeckCardEntry[];
  sideboard: DeckCardEntry[];
  sourceUrl?: string;
  guideNotes?: string;
  createdAt: string;
  updatedAt: string;
}
