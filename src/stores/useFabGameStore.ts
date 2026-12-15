import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { FabFormat, PitchValue, PlayerSeat, PlayerTableState } from '../types/fab';
import {
  getStartingLifeForFormat,
  createInitialPlayerState,
  applyLifeDelta,
  getPitchResourceValue,
  applyFloatingPitchDelta,
  applyActionPointsDelta,
  applyTurnDamageDelta,
  createResetTurnState,
} from '../domain/fabRules';

interface FabGameState {
  format: FabFormat;
  customStartingLife: number;
  players: Record<PlayerSeat, PlayerTableState>;
  adjustLife: (seat: PlayerSeat, delta: number) => void;
  setPlayerStartingLife: (seat: PlayerSeat, startingLife: number) => void;
  setPlayerHeroName: (seat: PlayerSeat, heroName: string) => void;
  addPitchByColor: (seat: PlayerSeat, pitch: PitchValue) => void;
  adjustFloatingPitch: (seat: PlayerSeat, delta: number) => void;
  adjustActionPoints: (seat: PlayerSeat, delta: number) => void;
  adjustTurnDamage: (seat: PlayerSeat, delta: number) => void;
  resetTurn: (seat?: PlayerSeat) => void;
  resetMatch: (format: FabFormat, customLife?: number) => void;
}

const defaultStartingLife = 40;

export const useFabGameStore = create<FabGameState>()(
  persist(
    (set) => ({
      format: 'cc',
      customStartingLife: defaultStartingLife,
      players: {
        player: createInitialPlayerState(defaultStartingLife, 'Player Hero'),
        opponent: createInitialPlayerState(defaultStartingLife, 'Opponent Hero'),
      },
      adjustLife: (seat, delta) =>
        set((state) => {
          const current = state.players[seat];
          if (!current) return state;
          return {
            players: {
              ...state.players,
              [seat]: {
                ...current,
                life: applyLifeDelta(current.life, delta),
              },
            },
          };
        }),
      setPlayerStartingLife: (seat, startingLife) =>
        set((state) => {
          const current = state.players[seat];
          if (!current) return state;
          const safeLife = startingLife >= 1 ? startingLife : 1;
          const diff = safeLife - current.startingLife;
          const newLife = applyLifeDelta(current.life, diff);
          return {
            customStartingLife: seat === 'player' ? safeLife : state.customStartingLife,
            players: {
              ...state.players,
              [seat]: {
                ...current,
                startingLife: safeLife,
                life: newLife,
              },
            },
          };
        }),
      setPlayerHeroName: (seat, heroName) =>
        set((state) => {
          const current = state.players[seat];
          if (!current) return state;
          return {
            players: {
              ...state.players,
              [seat]: {
                ...current,
                heroName,
              },
            },
          };
        }),
      addPitchByColor: (seat, pitch) =>
        set((state) => {
          const current = state.players[seat];
          if (!current) return state;
          const value = getPitchResourceValue(pitch);
          return {
            players: {
              ...state.players,
              [seat]: {
                ...current,
                floatingPitch: applyFloatingPitchDelta(current.floatingPitch, value),
              },
            },
          };
        }),
      adjustFloatingPitch: (seat, delta) =>
        set((state) => {
          const current = state.players[seat];
          if (!current) return state;
          return {
            players: {
              ...state.players,
              [seat]: {
                ...current,
                floatingPitch: applyFloatingPitchDelta(current.floatingPitch, delta),
              },
            },
          };
        }),
      adjustActionPoints: (seat, delta) =>
        set((state) => {
          const current = state.players[seat];
          if (!current) return state;
          return {
            players: {
              ...state.players,
              [seat]: {
                ...current,
                actionPoints: applyActionPointsDelta(current.actionPoints, delta),
              },
            },
          };
        }),
      adjustTurnDamage: (seat, delta) =>
        set((state) => {
          const current = state.players[seat];
          if (!current) return state;
          return {
            players: {
              ...state.players,
              [seat]: {
                ...current,
                turnDamage: applyTurnDamageDelta(current.turnDamage, delta),
              },
            },
          };
        }),
      resetTurn: (seat) =>
        set((state) => {
          if (seat) {
            const current = state.players[seat];
            if (!current) return state;
            return {
              players: {
                ...state.players,
                [seat]: createResetTurnState(current),
              },
            };
          }
          return {
            players: {
              player: createResetTurnState(state.players.player),
              opponent: createResetTurnState(state.players.opponent),
            },
          };
        }),
      resetMatch: (format, customLife) =>
        set(() => {
          const life = getStartingLifeForFormat(format, customLife);
          return {
            format,
            customStartingLife: format === 'custom' && customLife && customLife >= 1 ? customLife : life,
            players: {
              player: createInitialPlayerState(life, 'Player Hero'),
              opponent: createInitialPlayerState(life, 'Opponent Hero'),
            },
          };
        }),
    }),
    {
      name: 'mana-e-dados-fab-game-v1',
    }
  )
);
