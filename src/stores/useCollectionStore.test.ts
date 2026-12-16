import { beforeEach, describe, expect, it } from 'vitest';
import { getCardCollectionKey } from '../domain/collectionMath';
import type { FabCard } from '../types/fab';
import {
  COLLECTION_STORAGE_KEY,
  buildOwnedCountMap,
  useCollectionStore,
} from './useCollectionStore';

function makeCard(overrides: Partial<FabCard> = {}): FabCard {
  return {
    id: overrides.id ?? 'card-1',
    name: overrides.name ?? 'Arc Lightning',
    pitch: overrides.pitch !== undefined ? overrides.pitch : 2,
    cost: 0,
    power: null,
    defense: 2,
    classes: ['Runeblade'],
    types: ['Action'],
    rulesText: '',
    legalities: ['cc', 'blitz'],
  };
}

describe('useCollectionStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useCollectionStore.setState({ items: {} });
  });

  it('sets, adjusts, removes at <= 0, and clears collection items with persistence', () => {
    const store = useCollectionStore.getState();
    const arc = makeCard({ id: 'arc-1', name: 'Arc Lightning', pitch: 2 });
    const key = getCardCollectionKey(arc);

    store.setOwnedQuantity(arc, 3);
    expect(useCollectionStore.getState().items[key]?.ownedQuantity).toBe(3);
    expect(localStorage.getItem(COLLECTION_STORAGE_KEY)).toBeTruthy();

    store.adjustOwnedQuantity(arc, -1);
    expect(useCollectionStore.getState().items[key]?.ownedQuantity).toBe(2);

    store.adjustOwnedQuantity(arc, -5);
    expect(useCollectionStore.getState().items[key]).toBeUndefined();

    store.setOwnedQuantity(arc, 1);
    store.setOwnedQuantity(arc, 0);
    expect(useCollectionStore.getState().items[key]).toBeUndefined();

    store.setOwnedQuantity(arc, 2);
    store.clearCollection();
    expect(useCollectionStore.getState().items).toEqual({});
  });

  it('treats distinct printings of the same card name and pitch as one collection key', () => {
    const store = useCollectionStore.getState();
    const firstPrint = makeCard({ id: 'sink-1', name: 'Sink Below', pitch: 1 });
    const secondPrint = makeCard({ id: 'sink-2', name: '  sink below ', pitch: 1 });

    store.adjustOwnedQuantity(firstPrint, 1);
    store.adjustOwnedQuantity(secondPrint, 2);

    const items = useCollectionStore.getState().items;
    expect(Object.keys(items)).toHaveLength(1);
    expect(buildOwnedCountMap(items)).toEqual({
      'sink below::1': 3,
    });
  });
});
