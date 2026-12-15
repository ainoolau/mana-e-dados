export type DieType = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100';
export type RollMode = 'normal' | 'advantage' | 'disadvantage';

export interface DiceRollRecord {
  id: string;
  die: DieType;
  mode: RollMode;
  rolls: number[];
  result: number;
  isNatural20: boolean;
  isNatural1: boolean;
  timestamp: string;
}
