import { beforeEach, describe, expect, it } from 'vitest';
import { useFabGameStore } from './useFabGameStore';

describe('useFabGameStore', () => {
  it('starts in setup status with coherent Young heroes and official health', () => {
    const initial = useFabGameStore.getInitialState();
    expect(initial.format).toBe('young');
    expect(initial.matchStatus).toBe('setup');
    expect(initial.matchStartedAt).toBeNull();
    expect(initial.matchEndedAt).toBeNull();
    expect(initial.winnerSeat).toBeNull();
    expect(initial.finishReason).toBeNull();
    expect(initial.players.player.startingLife).toBe(20);
    expect(initial.players.opponent.startingLife).toBe(20);
  });

  beforeEach(() => {
    useFabGameStore.setState({
      format: 'adult',
      matchStatus: 'playing',
      winnerSeat: null,
      finishReason: null,
      opponentName: '',
      lifeHistory: [],
      showPitchTracker: false,
      players: {
        player: {
          life: 40,
          startingLife: 40,
          floatingPitch: 0,
          actionPoints: 1,
          turnDamage: 0,
          heroName: 'Aurora, Legacy of Tempest',
        },
        opponent: {
          life: 40,
          startingLife: 40,
          floatingPitch: 0,
          actionPoints: 1,
          turnDamage: 0,
          heroName: 'Enigma, Ledger of Ancestry',
        },
      },
    });
  });

  it('adjusts player life with clamp and logs coalesced life history', () => {
    const store = useFabGameStore.getState();
    store.adjustLife('player', -3);
    store.adjustLife('player', -2);

    const state = useFabGameStore.getState();
    expect(state.players.player.life).toBe(35);
    expect(state.lifeHistory).toHaveLength(1);
    expect(state.lifeHistory[0]?.delta).toBe(-5);
    expect(state.lifeHistory[0]?.playerLife).toBe(35);

    store.adjustLife('player', -50);
    expect(useFabGameStore.getState().players.player.life).toBe(0);
  });

  it('always applies official hero health when selecting a hero', () => {
    const store = useFabGameStore.getState();
    store.setPlayerHeroName('opponent', 'Iyslander');
    expect(useFabGameStore.getState().players.opponent.heroName).toBe('Iyslander');

    store.setPlayerHero('player', {
      name: 'Oscilio, Constella Intelligence',
      imageUrl: 'https://example.com/oscilio.webp',
      health: 36,
    });
    const player = useFabGameStore.getState().players.player;
    expect(player.heroName).toBe('Oscilio, Constella Intelligence');
    expect(player.heroImageUrl).toBe('https://example.com/oscilio.webp');
    expect(player.life).toBe(36);
    expect(player.startingLife).toBe(36);
  });

  it('stores opponent name for post-match journal handoff', () => {
    useFabGameStore.getState().setOpponentName('Lucas');
    expect(useFabGameStore.getState().opponentName).toBe('Lucas');
  });

  it('adds pitch by color and adjusts floating pitch, AP, and turn damage', () => {
    const store = useFabGameStore.getState();
    store.addPitchByColor('player', 1);
    store.addPitchByColor('player', 3);
    expect(useFabGameStore.getState().players.player.floatingPitch).toBe(4);

    store.adjustFloatingPitch('player', 2);
    store.adjustActionPoints('player', 1);
    store.adjustTurnDamage('player', 6);

    const player = useFabGameStore.getState().players.player;
    expect(player.floatingPitch).toBe(6);
    expect(player.actionPoints).toBe(2);
    expect(player.turnDamage).toBe(6);
  });

  it('resets turn resources for single or both seats', () => {
    const store = useFabGameStore.getState();
    store.adjustFloatingPitch('player', 3);
    store.adjustActionPoints('player', 1);
    store.adjustTurnDamage('player', 5);

    store.resetTurn('player');
    const player = useFabGameStore.getState().players.player;
    expect(player.floatingPitch).toBe(0);
    expect(player.actionPoints).toBe(1);
    expect(player.turnDamage).toBe(0);

    store.adjustFloatingPitch('opponent', 2);
    store.resetTurn();
    expect(useFabGameStore.getState().players.opponent.floatingPitch).toBe(0);
  });

  it('switches heroes automatically to matching Young/Adult versions with official HP on resetMatch', () => {
    const store = useFabGameStore.getState();
    store.setPlayerHero('player', { name: 'Oscilio, Constella Intelligence', health: 36 });
    store.adjustLife('player', -4);
    expect(useFabGameStore.getState().lifeHistory).toHaveLength(1);

    store.resetMatch('young');
    let state = useFabGameStore.getState();
    expect(state.format).toBe('young');
    expect(state.players.player.heroName).toBe('Oscilio');
    expect(state.players.player.life).toBe(18);
    expect(state.players.player.startingLife).toBe(18);
    expect(state.players.opponent.heroName).toBe('Enigma');
    expect(state.players.opponent.life).toBe(20);
    expect(state.lifeHistory).toHaveLength(0);

    store.resetMatch('adult');
    state = useFabGameStore.getState();
    expect(state.format).toBe('adult');
    expect(state.players.player.heroName).toBe('Oscilio, Constella Intelligence');
    expect(state.players.player.life).toBe(36);
    expect(state.players.opponent.heroName).toBe('Enigma, Ledger of Ancestry');
    expect(state.players.opponent.life).toBe(40);
  });

  it('toggles optional pitch tracker visibility', () => {
    expect(useFabGameStore.getState().showPitchTracker).toBe(false);
    useFabGameStore.getState().setShowPitchTracker(true);
    expect(useFabGameStore.getState().showPitchTracker).toBe(true);
  });

  it('starts combat from setup preserving heroes and opponent', () => {
    const store = useFabGameStore.getState();
    store.returnToSetup();
    store.setOpponentName('Camila');
    store.setPlayerHero('player', { name: 'Kano, Dracai of Aether', health: 30 });
    store.adjustLife('player', -5);

    expect(useFabGameStore.getState().matchStatus).toBe('setup');

    store.startMatch(1_000_000);
    const playingState = useFabGameStore.getState();
    expect(playingState.matchStatus).toBe('playing');
    expect(playingState.matchStartedAt).toBe(1_000_000);
    expect(playingState.matchEndedAt).toBeNull();
    expect(playingState.winnerSeat).toBeNull();
    expect(playingState.opponentName).toBe('Camila');
    expect(playingState.players.player.heroName).toBe('Kano, Dracai of Aether');
    expect(playingState.players.player.life).toBe(30);
    expect(playingState.lifeHistory).toHaveLength(0);
  });

  it('detects victory automatically when a player reaches 0 life and allows dismissing or returning to setup', () => {
    const store = useFabGameStore.getState();
    store.setOpponentName('Lucas');
    store.setPlayerHero('player', { name: 'Kano, Dracai of Aether', health: 30 });
    store.adjustLife('opponent', -40);

    let state = useFabGameStore.getState();
    expect(state.players.opponent.life).toBe(0);
    expect(state.matchStatus).toBe('finished');
    expect(state.winnerSeat).toBe('player');
    expect(state.finishReason).toBe('life-zero');

    store.dismissVictory();
    state = useFabGameStore.getState();
    expect(state.matchStatus).toBe('playing');
    expect(state.winnerSeat).toBeNull();
    expect(state.finishReason).toBeNull();

    store.returnToSetup();
    state = useFabGameStore.getState();
    expect(state.matchStatus).toBe('setup');
    expect(state.winnerSeat).toBeNull();
    expect(state.finishReason).toBeNull();
    expect(state.players.opponent.life).toBe(40);
    expect(state.players.player.life).toBe(30);
    expect(state.opponentName).toBe('Lucas');
    expect(state.players.player.heroName).toBe('Kano, Dracai of Aether');
  });

  it('handles concession, agreed draw, and rematch preserving heroes and opponent', () => {
    const store = useFabGameStore.getState();
    store.setOpponentName('Beatriz');
    store.setPlayerHero('player', {
      name: 'Enigma, Ledger of Ancestry',
      imageUrl: 'https://example.com/enigma.webp',
      health: 40,
    });
    store.adjustLife('player', -18);

    store.concedeMatch('player', 1_250_000);
    let state = useFabGameStore.getState();
    expect(state.matchStatus).toBe('finished');
    expect(state.matchEndedAt).toBe(1_250_000);
    expect(state.winnerSeat).toBe('opponent');
    expect(state.finishReason).toBe('concede');

    store.rematch(1_300_000);
    state = useFabGameStore.getState();
    expect(state.matchStatus).toBe('playing');
    expect(state.matchStartedAt).toBe(1_300_000);
    expect(state.matchEndedAt).toBeNull();
    expect(state.winnerSeat).toBeNull();
    expect(state.finishReason).toBeNull();
    expect(state.lifeHistory).toHaveLength(0);
    expect(state.opponentName).toBe('Beatriz');
    expect(state.players.player.heroName).toBe('Enigma, Ledger of Ancestry');
    expect(state.players.player.heroImageUrl).toBe('https://example.com/enigma.webp');
    expect(state.players.player.life).toBe(40);

    store.declareDraw('agreed-draw');
    state = useFabGameStore.getState();
    expect(state.matchStatus).toBe('finished');
    expect(state.winnerSeat).toBeNull();
    expect(state.finishReason).toBe('agreed-draw');
  });
});
