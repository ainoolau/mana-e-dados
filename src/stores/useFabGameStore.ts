import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_OPPONENT_HERO, DEFAULT_PLAYER_HERO } from '../domain/fabHeroes';
import {
  applyActionPointsDelta,
  applyFloatingPitchDelta,
  applyLifeDelta,
  applyTurnDamageDelta,
  createInitialPlayerState,
  createResetTurnState,
  getPitchResourceValue,
  getStartingLifeForFormat,
} from '../domain/fabRules';
import { getOppositeSeat } from '../domain/turnRules';
import type {
  FabFormat,
  LifeHistoryEntry,
  PitchValue,
  PlayerSeat,
  PlayerTableState,
  TurnLogEntry,
} from '../types/fab';

export interface HeroSelectionInput {
  name: string;
  imageUrl?: string;
  health?: number | null;
  applyHealth?: boolean;
}

export interface FabGameState {
  format: FabFormat;
  customStartingLife: number;
  opponentName: string;
  players: Record<PlayerSeat, PlayerTableState>;
  lifeHistory: LifeHistoryEntry[];
  turnNumber: number;
  activeSeat: PlayerSeat;
  turnStartedAt: number;
  turnLogs: TurnLogEntry[];
  showPitchTracker: boolean;

  adjustLife: (seat: PlayerSeat, delta: number) => void;
  setPlayerStartingLife: (seat: PlayerSeat, startingLife: number) => void;
  setPlayerHeroName: (seat: PlayerSeat, heroName: string) => void;
  setPlayerHero: (seat: PlayerSeat, hero: HeroSelectionInput) => void;
  setOpponentName: (name: string) => void;
  addPitchByColor: (seat: PlayerSeat, pitch: PitchValue) => void;
  adjustFloatingPitch: (seat: PlayerSeat, delta: number) => void;
  adjustActionPoints: (seat: PlayerSeat, delta: number) => void;
  adjustTurnDamage: (seat: PlayerSeat, delta: number) => void;
  resetTurn: (seat?: PlayerSeat) => void;
  setStartingSeat: (seat: PlayerSeat) => void;
  passTurn: (nowMs?: number) => void;
  setShowPitchTracker: (enabled: boolean) => void;
  resetMatch: (format: FabFormat, customLife?: number) => void;
  clearLifeHistory: () => void;
}

export const FAB_GAME_STORAGE_KEY = 'mana-e-dados-fab-game-v1';
const COALESCE_WINDOW_MS = 2500;
const MAX_LIFE_HISTORY = 60;

function createHistoryId(): string {
  return `lh-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function appendLifeHistory(
  history: LifeHistoryEntry[],
  seat: PlayerSeat,
  delta: number,
  opponentLife: number,
  playerLife: number,
  turnNumber: number,
  activeSeat: PlayerSeat,
): LifeHistoryEntry[] {
  const now = Date.now();
  const latest = history[0];

  if (
    latest &&
    latest.seat === seat &&
    (latest.turnNumber ?? turnNumber) === turnNumber &&
    (latest.activeSeat ?? activeSeat) === activeSeat &&
    now - Date.parse(latest.timestamp) <= COALESCE_WINDOW_MS
  ) {
    const mergedDelta = latest.delta + delta;
    if (mergedDelta === 0) {
      return history.slice(1);
    }
    const updated: LifeHistoryEntry = {
      ...latest,
      timestamp: new Date(now).toISOString(),
      delta: mergedDelta,
      opponentLife,
      playerLife,
      turnNumber,
      activeSeat,
    };
    return [updated, ...history.slice(1)];
  }

  const nextEntry: LifeHistoryEntry = {
    id: createHistoryId(),
    timestamp: new Date(now).toISOString(),
    seat,
    delta,
    opponentLife,
    playerLife,
    turnNumber,
    activeSeat,
  };

  return [nextEntry, ...history].slice(0, MAX_LIFE_HISTORY);
}

function buildInitialPlayers(
  startingLife: number,
  existing?: Record<PlayerSeat, PlayerTableState>,
): Record<PlayerSeat, PlayerTableState> {
  return {
    opponent: {
      ...createInitialPlayerState(
        startingLife,
        existing?.opponent.heroName ?? DEFAULT_OPPONENT_HERO.name,
      ),
      heroImageUrl: existing?.opponent.heroImageUrl ?? DEFAULT_OPPONENT_HERO.imageUrl,
    },
    player: {
      ...createInitialPlayerState(
        startingLife,
        existing?.player.heroName ?? DEFAULT_PLAYER_HERO.name,
      ),
      heroImageUrl: existing?.player.heroImageUrl ?? DEFAULT_PLAYER_HERO.imageUrl,
    },
  };
}

export const useFabGameStore = create<FabGameState>()(
  persist(
    (set) => ({
      format: 'blitz',
      customStartingLife: 20,
      opponentName: '',
      players: buildInitialPlayers(20),
      lifeHistory: [],
      turnNumber: 1,
      activeSeat: 'player',
      turnStartedAt: Date.now(),
      turnLogs: [],
      showPitchTracker: false,

      adjustLife: (seat, delta) =>
        set((state) => {
          const current = state.players[seat];
          const nextLife = applyLifeDelta(current.life, delta);
          const actualDelta = nextLife - current.life;
          if (actualDelta === 0) {
            return state;
          }

          const nextPlayers: Record<PlayerSeat, PlayerTableState> = {
            ...state.players,
            [seat]: {
              ...current,
              life: nextLife,
            },
          };

          return {
            players: nextPlayers,
            lifeHistory: appendLifeHistory(
              state.lifeHistory,
              seat,
              actualDelta,
              nextPlayers.opponent.life,
              nextPlayers.player.life,
              state.turnNumber,
              state.activeSeat,
            ),
          };
        }),

      setPlayerStartingLife: (seat, startingLife) =>
        set((state) => {
          const validLife =
            Number.isFinite(startingLife) && startingLife >= 1
              ? Math.floor(startingLife)
              : 1;
          return {
            players: {
              ...state.players,
              [seat]: {
                ...state.players[seat],
                startingLife: validLife,
                life: validLife,
              },
            },
          };
        }),

      setPlayerHeroName: (seat, heroName) =>
        set((state) => ({
          players: {
            ...state.players,
            [seat]: {
              ...state.players[seat],
              heroName: heroName.trim() || undefined,
            },
          },
        })),

      setPlayerHero: (seat, hero) =>
        set((state) => {
          const current = state.players[seat];
          const validHealth =
            hero.applyHealth &&
            typeof hero.health === 'number' &&
            Number.isFinite(hero.health) &&
            hero.health >= 1
              ? Math.floor(hero.health)
              : null;

          return {
            players: {
              ...state.players,
              [seat]: {
                ...current,
                heroName: hero.name.trim() || undefined,
                heroImageUrl: hero.imageUrl,
                startingLife: validHealth ?? current.startingLife,
                life: validHealth ?? current.life,
              },
            },
          };
        }),

      setOpponentName: (name) => set({ opponentName: name }),

      addPitchByColor: (seat, pitch) =>
        set((state) => {
          const amount = getPitchResourceValue(pitch);
          return {
            players: {
              ...state.players,
              [seat]: {
                ...state.players[seat],
                floatingPitch: applyFloatingPitchDelta(
                  state.players[seat].floatingPitch,
                  amount,
                ),
              },
            },
          };
        }),

      adjustFloatingPitch: (seat, delta) =>
        set((state) => ({
          players: {
            ...state.players,
            [seat]: {
              ...state.players[seat],
              floatingPitch: applyFloatingPitchDelta(
                state.players[seat].floatingPitch,
                delta,
              ),
            },
          },
        })),

      adjustActionPoints: (seat, delta) =>
        set((state) => ({
          players: {
            ...state.players,
            [seat]: {
              ...state.players[seat],
              actionPoints: applyActionPointsDelta(
                state.players[seat].actionPoints,
                delta,
              ),
            },
          },
        })),

      adjustTurnDamage: (seat, delta) =>
        set((state) => ({
          players: {
            ...state.players,
            [seat]: {
              ...state.players[seat],
              turnDamage: applyTurnDamageDelta(state.players[seat].turnDamage, delta),
            },
          },
        })),

      resetTurn: (seat) =>
        set((state) => {
          if (seat) {
            return {
              players: {
                ...state.players,
                [seat]: createResetTurnState(state.players[seat]),
              },
            };
          }
          return {
            players: {
              opponent: createResetTurnState(state.players.opponent),
              player: createResetTurnState(state.players.player),
            },
          };
        }),

      setStartingSeat: (seat) =>
        set((state) => ({
          activeSeat: seat,
          turnNumber: 1,
          turnStartedAt: Date.now(),
          turnLogs: [],
          players: {
            opponent: createResetTurnState(state.players.opponent),
            player: createResetTurnState(state.players.player),
          },
        })),

      passTurn: (nowMs) =>
        set((state) => {
          const effectiveNow =
            typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
          const durationSeconds = Math.max(
            0,
            Math.round((effectiveNow - state.turnStartedAt) / 1000),
          );
          const endedSeat = state.activeSeat;
          const entry: TurnLogEntry = {
            turnNumber: state.turnNumber,
            seat: endedSeat,
            durationSeconds,
            endedAt: new Date(effectiveNow).toISOString(),
          };

          return {
            turnNumber: state.turnNumber + 1,
            activeSeat: getOppositeSeat(endedSeat),
            turnStartedAt: effectiveNow,
            turnLogs: [...state.turnLogs, entry],
            players: {
              ...state.players,
              [endedSeat]: createResetTurnState(state.players[endedSeat]),
            },
          };
        }),

      setShowPitchTracker: (enabled) => set({ showPitchTracker: enabled }),

      resetMatch: (format, customLife) =>
        set((state) => {
          const startingLife = getStartingLifeForFormat(format, customLife);
          return {
            format,
            customStartingLife:
              format === 'custom' ? startingLife : state.customStartingLife,
            players: buildInitialPlayers(startingLife, state.players),
            lifeHistory: [],
            turnNumber: 1,
            activeSeat: 'player',
            turnStartedAt: Date.now(),
            turnLogs: [],
          };
        }),

      clearLifeHistory: () => set({ lifeHistory: [] }),
    }),
    {
      name: FAB_GAME_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<FabGameState> | undefined;
        if (!persisted) {
          return currentState;
        }
        const safeHistory: LifeHistoryEntry[] = Array.isArray(persisted.lifeHistory)
          ? persisted.lifeHistory.map((entry) => ({
              ...entry,
              turnNumber: typeof entry.turnNumber === 'number' ? entry.turnNumber : 1,
              activeSeat:
                entry.activeSeat === 'opponent' || entry.activeSeat === 'player'
                  ? entry.activeSeat
                  : entry.seat,
            }))
          : currentState.lifeHistory;

        return {
          ...currentState,
          ...persisted,
          turnNumber:
            typeof persisted.turnNumber === 'number' && persisted.turnNumber >= 1
              ? persisted.turnNumber
              : 1,
          activeSeat:
            persisted.activeSeat === 'opponent' || persisted.activeSeat === 'player'
              ? persisted.activeSeat
              : 'player',
          turnStartedAt:
            typeof persisted.turnStartedAt === 'number' && persisted.turnStartedAt > 0
              ? persisted.turnStartedAt
              : Date.now(),
          turnLogs: Array.isArray(persisted.turnLogs) ? persisted.turnLogs : [],
          showPitchTracker:
            typeof persisted.showPitchTracker === 'boolean'
              ? persisted.showPitchTracker
              : false,
          lifeHistory: safeHistory,
        };
      },
    },
  ),
);
