import { describe, it, expect, beforeEach } from 'vitest';
import { useFabGameStore } from './useFabGameStore';

describe('useFabGameStore', () => {
  beforeEach(() => {
    useFabGameStore.setState({
      format: 'cc',
      customStartingLife: 40,
      players: {
        player: { life: 40, startingLife: 40, floatingPitch: 0, actionPoints: 1, turnDamage: 0, heroName: 'Player Hero' },
        opponent: { life: 40, startingLife: 40, floatingPitch: 0, actionPoints: 1, turnDamage: 0, heroName: 'Opponent Hero' },
      },
    });
  });

  it('adjusts player life with clamp', () => {
    const store = useFabGameStore.getState();
    store.adjustLife('player', -10);
    expect(useFabGameStore.getState().players.player.life).toBe(30);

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

  it('sets player hero name', () => {
    const store = useFabGameStore.getState();
    store.setPlayerHeroName('opponent', 'Iyslander');
    expect(useFabGameStore.getState().players.opponent.heroName).toBe('Iyslander');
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
    let player = useFabGameStore.getState().players.player;
    expect(player.floatingPitch).toBe(0);
    expect(player.actionPoints).toBe(1);
    expect(player.turnDamage).toBe(0);

    // Both seats reset
    store.adjustFloatingPitch('opponent', 2);
    store.resetTurn();
    expect(useFabGameStore.getState().players.opponent.floatingPitch).toBe(0);
  });

  it('resets match for different formats', () => {
    const store = useFabGameStore.getState();
    store.resetMatch('blitz');
    expect(useFabGameStore.getState().format).toBe('blitz');
    expect(useFabGameStore.getState().players.player.life).toBe(20);

    store.resetMatch('custom', 35);
    expect(useFabGameStore.getState().format).toBe('custom');
    expect(useFabGameStore.getState().players.player.life).toBe(35);
  });
});
