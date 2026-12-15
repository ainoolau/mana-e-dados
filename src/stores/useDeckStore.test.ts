import { beforeEach, describe, expect, it } from 'vitest';
import type { FabCard } from '../types/fab';
import { DECKS_STORAGE_KEY, useDeckStore } from './useDeckStore';

function makeCard(overrides: Partial<FabCard> = {}): FabCard {
  return {
    id: overrides.id ?? 'card-1',
    name: overrides.name ?? 'Enlightened Strike',
    pitch: overrides.pitch !== undefined ? overrides.pitch : 1,
    cost: 0,
    power: 5,
    defense: 3,
    classes: ['Generic'],
    types: overrides.types ?? ['Action', 'Attack'],
    rulesText: '',
    legalities: ['cc', 'blitz'],
  };
}

describe('useDeckStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useDeckStore.setState({ decks: [], activeDeckId: null });
  });

  it('creates, updates, duplicates, selects, and deletes decks', () => {
    const store = useDeckStore.getState();
    const id = store.createDeck('Katsu Blitz', 'blitz');

    expect(useDeckStore.getState().activeDeckId).toBe(id);
    expect(useDeckStore.getState().decks).toHaveLength(1);

    store.updateDeckMeta(id, { name: 'Katsu CC', format: 'cc' });
    expect(useDeckStore.getState().decks[0]?.name).toBe('Katsu CC');
    expect(useDeckStore.getState().decks[0]?.format).toBe('cc');

    const copyId = store.duplicateDeck(id);
    expect(copyId).not.toBeNull();
    expect(useDeckStore.getState().decks).toHaveLength(2);
    expect(useDeckStore.getState().decks[0]?.name).toBe('Katsu CC (Cópia)');
    expect(useDeckStore.getState().activeDeckId).toBe(copyId);

    store.selectDeck(id);
    expect(useDeckStore.getState().activeDeckId).toBe(id);

    store.deleteDeck(id);
    expect(useDeckStore.getState().decks).toHaveLength(1);
    expect(useDeckStore.getState().activeDeckId).toBe(copyId);
    expect(localStorage.getItem(DECKS_STORAGE_KEY)).toBeTruthy();
  });

  it('sets hero directly or via addCardToDeck when card is Hero type', () => {
    const store = useDeckStore.getState();
    const deckId = store.createDeck('Bravo Deck', 'cc');
    const heroCard = makeCard({
      id: 'bravo-hero',
      name: 'Bravo, Showstopper',
      pitch: null,
      types: ['Hero'],
      classes: ['Guardian'],
    });

    store.addCardToDeck(deckId, heroCard);
    expect(useDeckStore.getState().decks[0]?.hero?.id).toBe('bravo-hero');

    store.setDeckHero(deckId, null);
    expect(useDeckStore.getState().decks[0]?.hero).toBeNull();
  });

  it('enforces the 11-card equipment cap in addCardToDeck and adjustCardQuantity', () => {
    const store = useDeckStore.getState();
    const deckId = store.createDeck('Equip Cap Test', 'cc');
    const weapon = makeCard({
      id: 'anothos',
      name: 'Anothos',
      pitch: null,
      types: ['Weapon', 'Hammer'],
    });
    const helm = makeCard({
      id: 'helm',
      name: 'Helm of Isen Peak',
      pitch: null,
      types: ['Equipment', 'Head'],
    });

    for (let i = 0; i < 11; i += 1) {
      store.addCardToDeck(deckId, weapon);
    }
    store.addCardToDeck(deckId, helm);

    const afterAdd = useDeckStore.getState().decks[0];
    expect(afterAdd?.equipment).toHaveLength(1);
    expect(afterAdd?.equipment[0]?.quantity).toBe(11);

    store.adjustCardQuantity(deckId, 'equipment', 'anothos', 2);
    expect(useDeckStore.getState().decks[0]?.equipment[0]?.quantity).toBe(11);

    store.adjustCardQuantity(deckId, 'equipment', 'anothos', -11);
    expect(useDeckStore.getState().decks[0]?.equipment).toHaveLength(0);
  });

  it('increments and removes mainDeck entries properly', () => {
    const store = useDeckStore.getState();
    const deckId = store.createDeck('Main Deck Test', 'blitz');
    const attackCard = makeCard({ id: 'scar-red', name: 'Scar for a Scar', pitch: 1 });

    store.addCardToDeck(deckId, attackCard);
    store.addCardToDeck(deckId, attackCard);
    expect(useDeckStore.getState().decks[0]?.mainDeck[0]?.quantity).toBe(2);

    store.adjustCardQuantity(deckId, 'mainDeck', 'scar-red', -1);
    expect(useDeckStore.getState().decks[0]?.mainDeck[0]?.quantity).toBe(1);

    store.adjustCardQuantity(deckId, 'mainDeck', 'scar-red', -1);
    expect(useDeckStore.getState().decks[0]?.mainDeck).toHaveLength(0);
  });
});
