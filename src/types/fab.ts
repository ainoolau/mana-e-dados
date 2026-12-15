export type FabFormat = 'cc' | 'blitz' | 'custom';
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
}

export interface FabCard {
  id: string;
  name: string;
  pitch: PitchValue | null;
  cost: number | null;
  power: number | null;
  defense: number | null;
  classes: string[];
  types: string[];
  rulesText: string;
  legalities: CardLegality[];
  imageUrl?: string;
}

export interface DeckCardEntry {
  card: FabCard;
  quantity: number;
}

export interface FabDeck {
  id: string;
  name: string;
  format: 'cc' | 'blitz';
  hero: FabCard | null;
  equipment: DeckCardEntry[];
  mainDeck: DeckCardEntry[];
  createdAt: string;
  updatedAt: string;
}
