import { beforeEach, describe, expect, it } from 'vitest';
import { useFabGameStore } from './useFabGameStore';

describe('useFabGameStore', () => {
  beforeEach(() => {
    useFabGameStore.setState({
      format: 'cc',
      customStartingLife: 40,
      opponentName: '',
      lifeHistory: [],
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
  });
});
