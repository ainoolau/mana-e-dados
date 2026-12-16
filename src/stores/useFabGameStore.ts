import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CURATED_HEROES, DEFAULT_OPPONENT_HERO, DEFAULT_PLAYER_HERO } from '../domain/fabHeroes';
import { normalizeCardImageUrl } from '../utils/cardImage';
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
import {
  advanceOvertimeState,
  computeAccumulatedTurnSeconds,
  getOppositeSeat,
} from '../domain/turnRules';
import type {
  FabFormat,
  LifeHistoryEntry,
  MatchFinishReason,
  MatchStatus,
  PitchValue,
  PlayerSeat,
  PlayerTableState,
  TurnLogEntry,
} from '../types/fab';

export interface HeroSelectionInput {
  name: string;
  imageUrl?: string;
  artFallbacks?: string[];
  health?: number | null;
  applyHealth?: boolean;
}

export interface FabGameState {
  format: FabFormat;
  customStartingLife: number;
  matchStatus: MatchStatus;
  winnerSeat: PlayerSeat | null;
  finishReason: MatchFinishReason | null;
  opponentName: string;
  players: Record<PlayerSeat, PlayerTableState>;
  lifeHistory: LifeHistoryEntry[];
  turnNumber: number;
  activeSeat: PlayerSeat;
  turnStartedAt: number | null;
  turnAccumulatedMs: number;
  isTurnTimerPaused: boolean;
  endOfRound: boolean;
  overtimeTurnsRemaining: number;
  turnLogs: TurnLogEntry[];
  showPitchTracker: boolean;

  startMatch: (starterSeat?: PlayerSeat) => void;
  returnToSetup: () => void;
  dismissVictory: () => void;
  pauseTurnTimer: (nowMs?: number) => void;
  resumeTurnTimer: (nowMs?: number) => void;
  triggerEndOfRound: () => void;
  concedeMatch: (concedingSeat: PlayerSeat) => void;
  declareDraw: (reason?: 'time-draw' | 'agreed-draw') => void;
  rematch: () => void;
  resetClocksAndTurns: () => void;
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

function resolveNowMs(nowMs?: number): number {
  return typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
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
      heroImageUrl:
        normalizeCardImageUrl(existing?.opponent.heroImageUrl) ?? DEFAULT_OPPONENT_HERO.imageUrl,
      heroArtFallbacks:
        existing?.opponent.heroArtFallbacks ?? [...(DEFAULT_OPPONENT_HERO.fallbackUrls ?? [])],
    },
    player: {
      ...createInitialPlayerState(
        startingLife,
        existing?.player.heroName ?? DEFAULT_PLAYER_HERO.name,
      ),
      heroImageUrl:
        normalizeCardImageUrl(existing?.player.heroImageUrl) ?? DEFAULT_PLAYER_HERO.imageUrl,
      heroArtFallbacks:
        existing?.player.heroArtFallbacks ?? [...(DEFAULT_PLAYER_HERO.fallbackUrls ?? [])],
    },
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
      format: 'blitz',
      customStartingLife: 20,
      matchStatus: 'setup',
      winnerSeat: null,
      finishReason: null,
      opponentName: '',
      players: buildInitialPlayers(20),
      lifeHistory: [],
      turnNumber: 1,
      activeSeat: 'player',
      turnStartedAt: null,
      turnAccumulatedMs: 0,
      isTurnTimerPaused: false,
      endOfRound: false,
      overtimeTurnsRemaining: 1,
      turnLogs: [],
      showPitchTracker: false,

      startMatch: (starterSeat) =>
        set((state) => ({
          matchStatus: 'playing',
          winnerSeat: null,
          finishReason: null,
          activeSeat: starterSeat ?? state.activeSeat,
          turnNumber: 1,
          turnStartedAt: Date.now(),
          turnAccumulatedMs: 0,
          isTurnTimerPaused: false,
          endOfRound: false,
          overtimeTurnsRemaining: 1,
          turnLogs: [],
          lifeHistory: [],
          players: restorePlayersForMatchStart(state.players),
        })),

      returnToSetup: () =>
        set((state) => ({
          matchStatus: 'setup',
          winnerSeat: null,
          finishReason: null,
          turnNumber: 1,
          turnStartedAt: null,
          turnAccumulatedMs: 0,
          isTurnTimerPaused: false,
          endOfRound: false,
          overtimeTurnsRemaining: 1,
          turnLogs: [],
          lifeHistory: [],
          players: restorePlayersForMatchStart(state.players),
        })),

      dismissVictory: () =>
        set((state) => ({
          matchStatus: 'playing',
          winnerSeat: null,
          finishReason: null,
          isTurnTimerPaused: false,
          turnStartedAt: state.turnStartedAt ?? Date.now(),
        })),

      pauseTurnTimer: (nowMs) =>
        set((state) => {
          const effectiveNow = resolveNowMs(nowMs);
          const addedMs =
            state.turnStartedAt !== null
              ? Math.max(0, effectiveNow - state.turnStartedAt)
              : 0;
          return {
            turnAccumulatedMs: state.turnAccumulatedMs + addedMs,
            turnStartedAt: null,
            isTurnTimerPaused: true,
          };
        }),

      resumeTurnTimer: (nowMs) =>
        set((state) => {
          if (state.matchStatus !== 'playing') {
            return state;
          }
          return {
            turnStartedAt: resolveNowMs(nowMs),
            isTurnTimerPaused: false,
          };
        }),

      triggerEndOfRound: () =>
        set((state) => {
          if (state.matchStatus !== 'playing' || state.endOfRound) {
            return state;
          }
          return {
            endOfRound: true,
            overtimeTurnsRemaining: 1,
          };
        }),

      concedeMatch: (concedingSeat) =>
        set({
          matchStatus: 'finished',
          winnerSeat: getOppositeSeat(concedingSeat),
          finishReason: 'concede',
          turnStartedAt: null,
          isTurnTimerPaused: true,
        }),

      declareDraw: (reason) =>
        set({
          matchStatus: 'finished',
          winnerSeat: null,
          finishReason: reason ?? 'agreed-draw',
          turnStartedAt: null,
          isTurnTimerPaused: true,
        }),

      rematch: () =>
        set((state) => ({
          matchStatus: 'playing',
          turnNumber: 1,
          turnAccumulatedMs: 0,
          turnStartedAt: Date.now(),
          isTurnTimerPaused: false,
          endOfRound: false,
          overtimeTurnsRemaining: 1,
          winnerSeat: null,
          finishReason: null,
          turnLogs: [],
          lifeHistory: [],
          players: restorePlayersForMatchStart(state.players),
        })),

      resetClocksAndTurns: () =>
        set((state) => ({
          turnNumber: 1,
          turnAccumulatedMs: 0,
          turnStartedAt: state.matchStatus === 'playing' ? Date.now() : null,
          isTurnTimerPaused: false,
          endOfRound: false,
          overtimeTurnsRemaining: 1,
          turnLogs: [],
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
              state.turnNumber,
              state.activeSeat,
            ),
            ...(didFinishMatch
              ? {
                  matchStatus: 'finished' as const,
                  winnerSeat: getOppositeSeat(seat),
                  finishReason: 'life-zero' as const,
                  turnStartedAt: null,
                  isTurnTimerPaused: true,
                }
              : {}),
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

      setStartingSeat: (seat) =>
        set((state) => {
          const isPlaying = state.matchStatus === 'playing';
          return {
            activeSeat: seat,
            turnNumber: 1,
            turnStartedAt: isPlaying ? Date.now() : null,
            turnAccumulatedMs: 0,
            isTurnTimerPaused: false,
            endOfRound: false,
            overtimeTurnsRemaining: 1,
            turnLogs: [],
            players: {
              opponent: createResetTurnState(state.players.opponent),
              player: createResetTurnState(state.players.player),
            },
          };
        }),

      passTurn: (nowMs) =>
        set((state) => {
          const effectiveNow = resolveNowMs(nowMs);
          const durationSeconds = computeAccumulatedTurnSeconds(
            state.turnAccumulatedMs,
            state.turnStartedAt,
            effectiveNow,
          );
          const endedSeat = state.activeSeat;
          const entry: TurnLogEntry = {
            turnNumber: state.turnNumber,
            seat: endedSeat,
            durationSeconds,
            endedAt: new Date(effectiveNow).toISOString(),
          };
          const nextPlayers = {
            ...state.players,
            [endedSeat]: createResetTurnState(state.players[endedSeat]),
          };
          const overtime = advanceOvertimeState(
            state.endOfRound,
            state.overtimeTurnsRemaining,
          );

          if (overtime.shouldEndAsDraw) {
            return {
              matchStatus: 'finished' as const,
              winnerSeat: null,
              finishReason: 'time-draw' as const,
              turnStartedAt: null,
              turnAccumulatedMs: 0,
              isTurnTimerPaused: true,
              overtimeTurnsRemaining: 0,
              turnLogs: [...state.turnLogs, entry],
              players: nextPlayers,
            };
          }

          return {
            turnNumber: state.turnNumber + 1,
            activeSeat: getOppositeSeat(endedSeat),
            turnAccumulatedMs: 0,
            overtimeTurnsRemaining: overtime.nextRemaining,
            turnStartedAt: state.isTurnTimerPaused ? null : effectiveNow,
            turnLogs: [...state.turnLogs, entry],
            players: nextPlayers,
          };
        }),

      setShowPitchTracker: (enabled) => set({ showPitchTracker: enabled }),

      resetMatch: (format, customLife) =>
        set((state) => {
          const startingLife = getStartingLifeForFormat(format, customLife);
          const nextStatus: MatchStatus =
            state.matchStatus === 'setup' ? 'setup' : 'playing';
          return {
            format,
            customStartingLife:
              format === 'custom' ? startingLife : state.customStartingLife,
            matchStatus: nextStatus,
            winnerSeat: null,
            finishReason: null,
            players: buildInitialPlayers(startingLife, state.players),
            lifeHistory: [],
            turnNumber: 1,
            activeSeat: 'player',
            turnStartedAt: nextStatus === 'playing' ? Date.now() : null,
            turnAccumulatedMs: 0,
            isTurnTimerPaused: false,
            endOfRound: false,
            overtimeTurnsRemaining: 1,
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
        const safeIsPaused =
          typeof persisted.isTurnTimerPaused === 'boolean'
            ? persisted.isTurnTimerPaused
            : false;
        const safeTurnStartedAt =
          safeMatchStatus === 'playing' && !safeIsPaused
            ? typeof persisted.turnStartedAt === 'number' && persisted.turnStartedAt > 0
              ? persisted.turnStartedAt
              : Date.now()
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
              ...entry,
              turnNumber: typeof entry.turnNumber === 'number' ? entry.turnNumber : 1,
              activeSeat:
                entry.activeSeat === 'opponent' || entry.activeSeat === 'player'
                  ? entry.activeSeat
                  : entry.seat,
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
          : currentState.players;

        return {
          ...currentState,
          ...persisted,
          players: safePlayers,
          matchStatus: safeMatchStatus,
          winnerSeat: safeWinnerSeat,
          finishReason: safeFinishReason,
          turnNumber:
            typeof persisted.turnNumber === 'number' && persisted.turnNumber >= 1
              ? persisted.turnNumber
              : 1,
          activeSeat:
            persisted.activeSeat === 'opponent' || persisted.activeSeat === 'player'
              ? persisted.activeSeat
              : 'player',
          turnStartedAt: safeTurnStartedAt,
          turnAccumulatedMs:
            typeof persisted.turnAccumulatedMs === 'number' &&
            Number.isFinite(persisted.turnAccumulatedMs) &&
            persisted.turnAccumulatedMs >= 0
              ? persisted.turnAccumulatedMs
              : 0,
          isTurnTimerPaused: safeIsPaused,
          endOfRound:
            typeof persisted.endOfRound === 'boolean' ? persisted.endOfRound : false,
          overtimeTurnsRemaining:
            typeof persisted.overtimeTurnsRemaining === 'number' &&
            Number.isFinite(persisted.overtimeTurnsRemaining)
              ? Math.max(0, Math.floor(persisted.overtimeTurnsRemaining))
              : 1,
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
