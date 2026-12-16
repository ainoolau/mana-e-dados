import { beforeEach, describe, expect, it } from 'vitest';
import { useFabGameStore } from './useFabGameStore';

describe('useFabGameStore', () => {
  it('starts in setup status with turnStartedAt null before combat begins', () => {
    const initial = useFabGameStore.getInitialState();
    expect(initial.matchStatus).toBe('setup');
    expect(initial.turnStartedAt).toBeNull();
    expect(initial.winnerSeat).toBeNull();
    expect(initial.turnAccumulatedMs).toBe(0);
    expect(initial.isTurnTimerPaused).toBe(false);
    expect(initial.endOfRound).toBe(false);
    expect(initial.overtimeTurnsRemaining).toBe(1);
    expect(initial.finishReason).toBeNull();
  });

  beforeEach(() => {
    useFabGameStore.setState({
      format: 'cc',
      customStartingLife: 40,
      matchStatus: 'playing',
      winnerSeat: null,
      finishReason: null,
      opponentName: '',
      lifeHistory: [],
      turnNumber: 1,
      activeSeat: 'player',
      turnStartedAt: 1_000_000,
      turnAccumulatedMs: 0,
      isTurnTimerPaused: false,
      endOfRound: false,
      overtimeTurnsRemaining: 1,
      turnLogs: [],
      showPitchTracker: false,
      players: {
        player: {
          life: 40,
          startingLife: 40,
          floatingPitch: 0,
          actionPoints: 1,
          turnDamage: 0,
          heroName: 'Player Hero',
        },
        opponent: {
          life: 40,
          startingLife: 40,
          floatingPitch: 0,
          actionPoints: 1,
          turnDamage: 0,
          heroName: 'Opponent Hero',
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

  it('sets player starting life and updates current life', () => {
    const store = useFabGameStore.getState();
    store.setPlayerStartingLife('player', 25);
    const player = useFabGameStore.getState().players.player;
    expect(player.startingLife).toBe(25);
    expect(player.life).toBe(25);
  });

  it('sets player hero name, artwork, and optional official hero health', () => {
    const store = useFabGameStore.getState();
    store.setPlayerHeroName('opponent', 'Iyslander');
    expect(useFabGameStore.getState().players.opponent.heroName).toBe('Iyslander');

    store.setPlayerHero('player', {
      name: 'Aurora',
      imageUrl: 'https://example.com/aurora.webp',
      health: 20,
      applyHealth: true,
    });
    const player = useFabGameStore.getState().players.player;
    expect(player.heroName).toBe('Aurora');
    expect(player.heroImageUrl).toBe('https://example.com/aurora.webp');
    expect(player.life).toBe(20);
    expect(player.startingLife).toBe(20);
  });

  it('stores opponent name for journal handoff', () => {
    useFabGameStore.getState().setOpponentName('Lucas');
    expect(useFabGameStore.getState().opponentName).toBe('Lucas');
  });

  it('adds pitch by color correctly', () => {
    const store = useFabGameStore.getState();
    store.addPitchByColor('player', 1);
    store.addPitchByColor('player', 3);
    expect(useFabGameStore.getState().players.player.floatingPitch).toBe(4);
  });

  it('adjusts floating pitch, action points, and turn damage', () => {
    const store = useFabGameStore.getState();
    store.adjustFloatingPitch('player', 2);
    store.adjustActionPoints('player', 1);
    store.adjustTurnDamage('player', 6);

    const player = useFabGameStore.getState().players.player;
    expect(player.floatingPitch).toBe(2);
    expect(player.actionPoints).toBe(2);
    expect(player.turnDamage).toBe(6);
  });

  it('resets turn for single or both seats', () => {
    const store = useFabGameStore.getState();
    store.adjustFloatingPitch('player', 3);
    store.adjustActionPoints('player', 0);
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

  it('resets match for different formats and clears life history', () => {
    const store = useFabGameStore.getState();
    store.adjustLife('player', -4);
    expect(useFabGameStore.getState().lifeHistory).toHaveLength(1);

    store.resetMatch('blitz');
    expect(useFabGameStore.getState().format).toBe('blitz');
    expect(useFabGameStore.getState().players.player.life).toBe(20);
    expect(useFabGameStore.getState().lifeHistory).toHaveLength(0);

    store.resetMatch('custom', 35);
    expect(useFabGameStore.getState().format).toBe('custom');
    expect(useFabGameStore.getState().players.player.life).toBe(35);
    expect(useFabGameStore.getState().turnNumber).toBe(1);
    expect(useFabGameStore.getState().turnLogs).toHaveLength(0);
  });

  it('sets starting seat cleanly for Turn 1', () => {
    const store = useFabGameStore.getState();
    store.passTurn(1_045_000);
    expect(useFabGameStore.getState().turnNumber).toBe(2);

    store.setStartingSeat('opponent');
    const state = useFabGameStore.getState();
    expect(state.activeSeat).toBe('opponent');
    expect(state.turnNumber).toBe(1);
    expect(state.turnLogs).toHaveLength(0);
  });

  it('passes turn, logs duration, alternates seat, and resets ended seat resources', () => {
    const store = useFabGameStore.getState();
    store.adjustFloatingPitch('player', 3);
    store.adjustActionPoints('player', 1);
    store.adjustTurnDamage('player', 8);

    store.passTurn(1_042_000);
    let state = useFabGameStore.getState();
    expect(state.turnNumber).toBe(2);
    expect(state.activeSeat).toBe('opponent');
    expect(state.turnStartedAt).toBe(1_042_000);
    expect(state.turnLogs).toHaveLength(1);
    expect(state.turnLogs[0]).toMatchObject({
      turnNumber: 1,
      seat: 'player',
      durationSeconds: 42,
    });
    expect(state.players.player.floatingPitch).toBe(0);
    expect(state.players.player.actionPoints).toBe(1);
    expect(state.players.player.turnDamage).toBe(0);

    store.passTurn(1_117_000);
    state = useFabGameStore.getState();
    expect(state.turnNumber).toBe(3);
    expect(state.activeSeat).toBe('player');
    expect(state.turnLogs).toHaveLength(2);
    expect(state.turnLogs[1]).toMatchObject({
      turnNumber: 2,
      seat: 'opponent',
      durationSeconds: 75,
    });
  });

  it('records turnNumber and activeSeat on life history entries and avoids cross-turn coalescing', () => {
    const store = useFabGameStore.getState();
    store.adjustLife('opponent', -4);
    store.passTurn(1_030_000);
    store.adjustLife('opponent', -2);

    const history = useFabGameStore.getState().lifeHistory;
    expect(history).toHaveLength(2);
    expect(history[0]?.turnNumber).toBe(2);
    expect(history[0]?.activeSeat).toBe('opponent');
    expect(history[1]?.turnNumber).toBe(1);
    expect(history[1]?.activeSeat).toBe('player');
  });

  it('toggles optional pitch tracker visibility', () => {
    expect(useFabGameStore.getState().showPitchTracker).toBe(false);
    useFabGameStore.getState().setShowPitchTracker(true);
    expect(useFabGameStore.getState().showPitchTracker).toBe(true);
  });

  it('starts combat from setup preserving heroes and opponent while activating clock', () => {
    const store = useFabGameStore.getState();
    store.returnToSetup();
    store.setOpponentName('Camila');
    store.setPlayerHero('player', { name: 'Aurora', health: 20, applyHealth: true });
    store.adjustLife('player', -5);
    store.setStartingSeat('opponent');

    let setupState = useFabGameStore.getState();
    expect(setupState.matchStatus).toBe('setup');
    expect(setupState.turnStartedAt).toBeNull();
    expect(setupState.activeSeat).toBe('opponent');

    store.startMatch();
    const playingState = useFabGameStore.getState();
    expect(playingState.matchStatus).toBe('playing');
    expect(playingState.winnerSeat).toBeNull();
    expect(playingState.turnStartedAt).not.toBeNull();
    expect(playingState.turnNumber).toBe(1);
    expect(playingState.activeSeat).toBe('opponent');
    expect(playingState.opponentName).toBe('Camila');
    expect(playingState.players.player.heroName).toBe('Aurora');
    expect(playingState.players.player.life).toBe(20);
    expect(playingState.lifeHistory).toHaveLength(0);
    expect(playingState.turnLogs).toHaveLength(0);
  });

  it('detects victory automatically when a player reaches 0 life and allows dismissing or returning to setup', () => {
    const store = useFabGameStore.getState();
    store.setOpponentName('Lucas');
    store.setPlayerHero('player', { name: 'Aurora', health: 20, applyHealth: true });
    store.adjustLife('opponent', -40);

    let state = useFabGameStore.getState();
    expect(state.players.opponent.life).toBe(0);
    expect(state.matchStatus).toBe('finished');
    expect(state.winnerSeat).toBe('player');
    expect(state.finishReason).toBe('life-zero');
    expect(state.turnStartedAt).toBeNull();
    expect(state.isTurnTimerPaused).toBe(true);

    store.dismissVictory();
    state = useFabGameStore.getState();
    expect(state.matchStatus).toBe('playing');
    expect(state.winnerSeat).toBeNull();
    expect(state.finishReason).toBeNull();
    expect(state.isTurnTimerPaused).toBe(false);
    expect(state.turnStartedAt).not.toBeNull();

    store.returnToSetup();
    state = useFabGameStore.getState();
    expect(state.matchStatus).toBe('setup');
    expect(state.winnerSeat).toBeNull();
    expect(state.finishReason).toBeNull();
    expect(state.turnStartedAt).toBeNull();
    expect(state.players.opponent.life).toBe(40);
    expect(state.players.player.life).toBe(20);
    expect(state.opponentName).toBe('Lucas');
    expect(state.players.player.heroName).toBe('Aurora');
  });

  it('pauses and resumes turn timer preserving accumulated turn duration', () => {
    const store = useFabGameStore.getState();

    // Active for 15s, then paused for 60s, then resumed for 10s
    store.pauseTurnTimer(1_015_000);
    let state = useFabGameStore.getState();
    expect(state.isTurnTimerPaused).toBe(true);
    expect(state.turnStartedAt).toBeNull();
    expect(state.turnAccumulatedMs).toBe(15_000);

    store.resumeTurnTimer(1_075_000);
    state = useFabGameStore.getState();
    expect(state.isTurnTimerPaused).toBe(false);
    expect(state.turnStartedAt).toBe(1_075_000);

    store.passTurn(1_085_000);
    state = useFabGameStore.getState();
    expect(state.turnLogs[0]?.durationSeconds).toBe(25);
    expect(state.turnAccumulatedMs).toBe(0);
    expect(state.turnStartedAt).toBe(1_085_000);
  });

  it('runs end-of-round final turns and declares a time draw if no winner emerges', () => {
    const store = useFabGameStore.getState();

    store.triggerEndOfRound();
    let state = useFabGameStore.getState();
    expect(state.endOfRound).toBe(true);
    expect(state.overtimeTurnsRemaining).toBe(1);
    expect(state.matchStatus).toBe('playing');

    // Player finishes current turn -> opponent gets 1 final turn
    store.passTurn(1_020_000);
    state = useFabGameStore.getState();
    expect(state.matchStatus).toBe('playing');
    expect(state.activeSeat).toBe('opponent');
    expect(state.turnNumber).toBe(2);
    expect(state.overtimeTurnsRemaining).toBe(0);

    // Opponent passes final turn without anyone reaching 0 life -> time draw
    store.passTurn(1_050_000);
    state = useFabGameStore.getState();
    expect(state.matchStatus).toBe('finished');
    expect(state.winnerSeat).toBeNull();
    expect(state.finishReason).toBe('time-draw');
    expect(state.turnStartedAt).toBeNull();
    expect(state.isTurnTimerPaused).toBe(true);
    expect(state.turnLogs).toHaveLength(2);
  });

  it('handles concession, agreed draw, and rematch preserving heroes and opponent', () => {
    const store = useFabGameStore.getState();
    store.setOpponentName('Beatriz');
    store.setPlayerHero('player', {
      name: 'Enigma',
      imageUrl: 'https://example.com/enigma.webp',
      health: 40,
      applyHealth: true,
    });
    store.adjustLife('player', -18);

    store.concedeMatch('player');
    let state = useFabGameStore.getState();
    expect(state.matchStatus).toBe('finished');
    expect(state.winnerSeat).toBe('opponent');
    expect(state.finishReason).toBe('concede');
    expect(state.turnStartedAt).toBeNull();
    expect(state.isTurnTimerPaused).toBe(true);

    store.rematch();
    state = useFabGameStore.getState();
    expect(state.matchStatus).toBe('playing');
    expect(state.winnerSeat).toBeNull();
    expect(state.finishReason).toBeNull();
    expect(state.turnNumber).toBe(1);
    expect(state.turnLogs).toHaveLength(0);
    expect(state.lifeHistory).toHaveLength(0);
    expect(state.endOfRound).toBe(false);
    expect(state.overtimeTurnsRemaining).toBe(1);
    expect(state.isTurnTimerPaused).toBe(false);
    expect(state.turnStartedAt).not.toBeNull();
    expect(state.opponentName).toBe('Beatriz');
    expect(state.players.player.heroName).toBe('Enigma');
    expect(state.players.player.heroImageUrl).toBe('https://example.com/enigma.webp');
    expect(state.players.player.life).toBe(40);

    store.declareDraw('agreed-draw');
    state = useFabGameStore.getState();
    expect(state.matchStatus).toBe('finished');
    expect(state.winnerSeat).toBeNull();
    expect(state.finishReason).toBe('agreed-draw');
  });

  it('resets turn counter, turn logs, and overtime when clocks are reset', () => {
    const store = useFabGameStore.getState();
    store.triggerEndOfRound();
    store.passTurn(1_020_000);
    expect(useFabGameStore.getState().turnNumber).toBe(2);
    expect(useFabGameStore.getState().endOfRound).toBe(true);

    store.resetClocksAndTurns();
    const resetState = useFabGameStore.getState();
    expect(resetState.turnNumber).toBe(1);
    expect(resetState.turnLogs).toHaveLength(0);
    expect(resetState.endOfRound).toBe(false);
    expect(resetState.overtimeTurnsRemaining).toBe(1);
    expect(resetState.turnAccumulatedMs).toBe(0);
    expect(resetState.isTurnTimerPaused).toBe(false);
  });
});
