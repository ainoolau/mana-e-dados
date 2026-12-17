import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  CURATED_HEROES,
  DEFAULT_HEROES_BY_FORMAT,
  findCounterpartHero,
  type CuratedHero,
} from '../domain/fabHeroes';
import {
  applyActionPointsDelta,
  applyFloatingPitchDelta,
  applyLifeDelta,
  applyTurnDamageDelta,
  createInitialPlayerState,
  createResetTurnState,
  getPitchResourceValue,
  normalizeTableFormat,
} from '../domain/fabRules';
import { getOppositeSeat } from '../domain/turnRules';
import type {
  FabFormat,
  LifeHistoryEntry,
  MatchFinishReason,
  MatchStatus,
  PitchValue,
  PlayerSeat,
  PlayerTableState,
} from '../types/fab';
import { normalizeCardImageUrl } from '../utils/cardImage';

export interface HeroSelectionInput {
  name: string;
  imageUrl?: string;
  artFallbacks?: string[];
  health?: number | null;
}

export interface FabGameState {
  format: FabFormat;
  matchStatus: MatchStatus;
  matchStartedAt: number | null;
  matchEndedAt: number | null;
  winnerSeat: PlayerSeat | null;
  finishReason: MatchFinishReason | null;
  opponentName: string;
  players: Record<PlayerSeat, PlayerTableState>;
  lifeHistory: LifeHistoryEntry[];
  showPitchTracker: boolean;

  startMatch: (nowMs?: number) => void;
  returnToSetup: () => void;
  dismissVictory: () => void;
  concedeMatch: (concedingSeat: PlayerSeat, nowMs?: number) => void;
  declareDraw: (reason?: 'time-draw' | 'agreed-draw', nowMs?: number) => void;
  rematch: (nowMs?: number) => void;
  adjustLife: (seat: PlayerSeat, delta: number) => void;
  setPlayerHeroName: (seat: PlayerSeat, heroName: string) => void;
  setPlayerHero: (seat: PlayerSeat, hero: HeroSelectionInput) => void;
  setOpponentName: (name: string) => void;
  addPitchByColor: (seat: PlayerSeat, pitch: PitchValue) => void;
  adjustFloatingPitch: (seat: PlayerSeat, delta: number) => void;
  adjustActionPoints: (seat: PlayerSeat, delta: number) => void;
  adjustTurnDamage: (seat: PlayerSeat, delta: number) => void;
  resetTurn: (seat?: PlayerSeat) => void;
  setShowPitchTracker: (enabled: boolean) => void;
  resetMatch: (format: FabFormat, heroCatalog?: readonly CuratedHero[]) => void;
  clearLifeHistory: () => void;
}

export const FAB_GAME_STORAGE_KEY = 'mana-e-dados-fab-game-v1';
const COALESCE_WINDOW_MS = 2500;
const MAX_LIFE_HISTORY = 60;

function createHistoryId(): string {
  return `lh-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function resolveNowMs(nowMs?: number): number {
  return typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
}

function appendLifeHistory(
  history: LifeHistoryEntry[],
  seat: PlayerSeat,
  delta: number,
  opponentLife: number,
  playerLife: number,
): LifeHistoryEntry[] {
  const now = Date.now();
  const latest = history[0];

  if (
    latest &&
    latest.seat === seat &&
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
  };

  return [nextEntry, ...history].slice(0, MAX_LIFE_HISTORY);
}

function buildSeatFromHero(hero: CuratedHero): PlayerTableState {
  return {
    ...createInitialPlayerState(hero.health, hero.name),
    heroImageUrl: hero.imageUrl,
    heroArtFallbacks: [...(hero.fallbackUrls ?? [])],
  };
}

function buildDefaultPlayersForFormat(
  format: FabFormat,
): Record<PlayerSeat, PlayerTableState> {
  const defaults = DEFAULT_HEROES_BY_FORMAT[format];
  return {
    opponent: buildSeatFromHero(defaults.opponent),
    player: buildSeatFromHero(defaults.player),
  };
}

function buildMatchedPlayersForFormat(
  format: FabFormat,
  existing: Record<PlayerSeat, PlayerTableState>,
  heroCatalog?: readonly CuratedHero[],
): Record<PlayerSeat, PlayerTableState> {
  const opponentHero = findCounterpartHero(
    existing.opponent.heroName,
    format,
    'opponent',
    heroCatalog,
  );
  const playerHero = findCounterpartHero(
    existing.player.heroName,
    format,
    'player',
    heroCatalog,
  );

  return {
    opponent: buildSeatFromHero(opponentHero),
    player: buildSeatFromHero(playerHero),
  };
}

function restorePlayersForMatchStart(
  players: Record<PlayerSeat, PlayerTableState>,
): Record<PlayerSeat, PlayerTableState> {
  return {
    opponent: {
      ...createResetTurnState(players.opponent),
      life: players.opponent.startingLife,
    },
    player: {
      ...createResetTurnState(players.player),
      life: players.player.startingLife,
    },
  };
}

export const useFabGameStore = create<FabGameState>()(
  persist(
    (set) => ({
      format: 'young',
      matchStatus: 'setup',
      matchStartedAt: null,
      matchEndedAt: null,
      winnerSeat: null,
      finishReason: null,
      opponentName: '',
      players: buildDefaultPlayersForFormat('young'),
      lifeHistory: [],
      showPitchTracker: false,

      startMatch: (nowMs) =>
        set((state) => ({
          matchStatus: 'playing',
          matchStartedAt: resolveNowMs(nowMs),
          matchEndedAt: null,
          winnerSeat: null,
          finishReason: null,
          lifeHistory: [],
          players: restorePlayersForMatchStart(state.players),
        })),

      returnToSetup: () =>
        set((state) => ({
          matchStatus: 'setup',
          matchStartedAt: null,
          matchEndedAt: null,
          winnerSeat: null,
          finishReason: null,
          lifeHistory: [],
          players: restorePlayersForMatchStart(state.players),
        })),

      dismissVictory: () =>
        set({
          matchStatus: 'playing',
          matchEndedAt: null,
          winnerSeat: null,
          finishReason: null,
        }),

      concedeMatch: (concedingSeat, nowMs) =>
        set({
          matchStatus: 'finished',
          matchEndedAt: resolveNowMs(nowMs),
          winnerSeat: getOppositeSeat(concedingSeat),
          finishReason: 'concede',
        }),

      declareDraw: (reason, nowMs) =>
        set({
          matchStatus: 'finished',
          matchEndedAt: resolveNowMs(nowMs),
          winnerSeat: null,
          finishReason: reason ?? 'agreed-draw',
        }),

      rematch: (nowMs) =>
        set((state) => ({
          matchStatus: 'playing',
          matchStartedAt: resolveNowMs(nowMs),
          matchEndedAt: null,
          winnerSeat: null,
          finishReason: null,
          lifeHistory: [],
          players: restorePlayersForMatchStart(state.players),
        })),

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

          const didFinishMatch = state.matchStatus === 'playing' && nextLife === 0;

          return {
            players: nextPlayers,
            lifeHistory: appendLifeHistory(
              state.lifeHistory,
              seat,
              actualDelta,
              nextPlayers.opponent.life,
              nextPlayers.player.life,
            ),
            ...(didFinishMatch
              ? {
                  matchStatus: 'finished' as const,
                  matchEndedAt: Date.now(),
                  winnerSeat: getOppositeSeat(seat),
                  finishReason: 'life-zero' as const,
                }
              : {}),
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
                heroImageUrl: normalizeCardImageUrl(hero.imageUrl),
                heroArtFallbacks: hero.artFallbacks?.map((u) => normalizeCardImageUrl(u) ?? u),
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

      setShowPitchTracker: (enabled) => set({ showPitchTracker: enabled }),

      resetMatch: (format, heroCatalog) =>
        set((state) => {
          const nextStatus: MatchStatus =
            state.matchStatus === 'setup' ? 'setup' : 'playing';
          return {
            format,
            matchStatus: nextStatus,
            matchStartedAt: nextStatus === 'playing' ? Date.now() : null,
            matchEndedAt: null,
            winnerSeat: null,
            finishReason: null,
            players: buildMatchedPlayersForFormat(format, state.players, heroCatalog),
            lifeHistory: [],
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
        const safeFormat = normalizeTableFormat(persisted.format);
        const safeMatchStatus: MatchStatus =
          persisted.matchStatus === 'setup' ||
          persisted.matchStatus === 'playing' ||
          persisted.matchStatus === 'finished'
            ? persisted.matchStatus
            : 'setup';
        const safeWinnerSeat: PlayerSeat | null =
          safeMatchStatus === 'finished' &&
          (persisted.winnerSeat === 'opponent' || persisted.winnerSeat === 'player')
            ? persisted.winnerSeat
            : null;
        const safeFinishReason: MatchFinishReason | null =
          safeMatchStatus === 'finished'
            ? persisted.finishReason === 'life-zero' ||
              persisted.finishReason === 'concede' ||
              persisted.finishReason === 'time-draw' ||
              persisted.finishReason === 'agreed-draw'
              ? persisted.finishReason
              : safeWinnerSeat !== null
                ? 'life-zero'
                : 'agreed-draw'
            : null;
        const safeHistory: LifeHistoryEntry[] = Array.isArray(persisted.lifeHistory)
          ? persisted.lifeHistory.map((entry) => ({
              id: entry.id,
              timestamp: entry.timestamp,
              seat: entry.seat,
              delta: entry.delta,
              opponentLife: entry.opponentLife,
              playerLife: entry.playerLife,
            }))
          : currentState.lifeHistory;

        const upgradeSeatArt = (seat: PlayerTableState): PlayerTableState => {
          const normalizedUrl = normalizeCardImageUrl(seat.heroImageUrl);
          if (normalizedUrl && normalizedUrl.includes('content.fabrary.net/hero-art/')) {
            return { ...seat, heroImageUrl: normalizedUrl };
          }
          const matchedCurated = seat.heroName
            ? CURATED_HEROES.find(
                (h) => h.name.toLowerCase() === seat.heroName?.trim().toLowerCase(),
              )
            : undefined;
          if (matchedCurated) {
            return {
              ...seat,
              heroImageUrl: matchedCurated.imageUrl,
              heroArtFallbacks: [...(matchedCurated.fallbackUrls ?? [])],
            };
          }
          return { ...seat, heroImageUrl: normalizedUrl };
        };

        const safePlayers = persisted.players
          ? {
              opponent: upgradeSeatArt(persisted.players.opponent ?? currentState.players.opponent),
              player: upgradeSeatArt(persisted.players.player ?? currentState.players.player),
            }
          : buildDefaultPlayersForFormat(safeFormat);

        return {
          ...currentState,
          format: safeFormat,
          opponentName: typeof persisted.opponentName === 'string' ? persisted.opponentName : '',
          players: safePlayers,
          matchStatus: safeMatchStatus,
          matchStartedAt:
            typeof persisted.matchStartedAt === 'number' && persisted.matchStartedAt > 0
              ? persisted.matchStartedAt
              : null,
          matchEndedAt:
            safeMatchStatus === 'finished' &&
            typeof persisted.matchEndedAt === 'number' &&
            persisted.matchEndedAt > 0
              ? persisted.matchEndedAt
              : null,
          winnerSeat: safeWinnerSeat,
          finishReason: safeFinishReason,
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
