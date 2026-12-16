import { DEFAULT_OPPONENT_HERO, DEFAULT_PLAYER_HERO } from '../domain/fabHeroes';
import { createInitialPlayerState } from '../domain/fabRules';
import { useCollectionStore } from '../stores/useCollectionStore';
import { useDeckStore } from '../stores/useDeckStore';
import { useDiceStore } from '../stores/useDiceStore';
import { useFabGameStore } from '../stores/useFabGameStore';
import { useJournalStore } from '../stores/useJournalStore';
import { DEFAULT_USD_TO_BRL_RATE, usePriceStore } from '../stores/usePriceStore';

/**
 * Resets all local user feature stores (decks, collection, journal, table state, dice, prices)
 * back to a clean Estado 0 without affecting remote cloud accounts.
 */
export function resetLocalUserData(): void {
  useDeckStore.setState({
    decks: [],
    activeDeckId: null,
  });

  useCollectionStore.setState({
    items: {},
  });

  useJournalStore.setState({
    opponents: [],
    entries: [],
  });

  useDiceStore.setState({
    selectedDie: 'd20',
    rollMode: 'normal',
    history: [],
  });

  usePriceStore.setState({
    prices: {},
    usdToBrlRate: DEFAULT_USD_TO_BRL_RATE,
  });

  useFabGameStore.setState({
    format: 'blitz',
    customStartingLife: 20,
    matchStatus: 'setup',
    winnerSeat: null,
    finishReason: null,
    opponentName: '',
    players: {
      opponent: {
        ...createInitialPlayerState(20, DEFAULT_OPPONENT_HERO.name),
        heroImageUrl: DEFAULT_OPPONENT_HERO.imageUrl,
        heroArtFallbacks: [...(DEFAULT_OPPONENT_HERO.fallbackUrls ?? [])],
      },
      player: {
        ...createInitialPlayerState(20, DEFAULT_PLAYER_HERO.name),
        heroImageUrl: DEFAULT_PLAYER_HERO.imageUrl,
        heroArtFallbacks: [...(DEFAULT_PLAYER_HERO.fallbackUrls ?? [])],
      },
    },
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
  });
}
