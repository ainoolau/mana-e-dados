import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getCardCollectionKey } from '../domain/collectionMath';
import type { CollectionItem, FabCard } from '../types/fab';

export const COLLECTION_STORAGE_KEY = 'mana-e-dados-collection-v1';

export interface CollectionStoreState {
  items: Record<string, CollectionItem>;
  setOwnedQuantity: (card: FabCard, quantity: number) => void;
  adjustOwnedQuantity: (card: FabCard, delta: number) => void;
  clearCollection: () => void;
}

function cloneCard(card: FabCard): FabCard {
  return {
    ...card,
    classes: [...card.classes],
    types: [...card.types],
    legalities: [...card.legalities],
  };
}

function applyQuantityUpdate(
  items: Record<string, CollectionItem>,
  card: FabCard,
  targetQuantity: number,
): Record<string, CollectionItem> {
  const key = getCardCollectionKey(card);
  const safeQuantity = Number.isFinite(targetQuantity) ? Math.floor(targetQuantity) : 0;

  if (safeQuantity <= 0) {
    if (!(key in items)) {
      return items;
    }
    const nextItems = { ...items };
    delete nextItems[key];
    return nextItems;
  }

  return {
    ...items,
    [key]: {
      card: cloneCard(card),
      ownedQuantity: safeQuantity,
      updatedAt: new Date().toISOString(),
    },
  };
}

/**
 * Maps stored CollectionItem entries to a lookup dictionary keyed by normalized card+pitch key.
 */
export function buildOwnedCountMap(items: Record<string, CollectionItem>): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const [key, item] of Object.entries(items)) {
    const qty = Number.isFinite(item.ownedQuantity) ? Math.max(0, Math.floor(item.ownedQuantity)) : 0;
    if (qty > 0) {
      counts[key] = qty;
    }
  }
  return counts;
}

/**
 * Zustand store managing the player's local Flesh and Blood card collection in localStorage.
 */
export const useCollectionStore = create<CollectionStoreState>()(
  persist(
    (set) => ({
      items: {},

      setOwnedQuantity: (card, quantity) => {
        set((state) => ({
          items: applyQuantityUpdate(state.items, card, quantity),
        }));
      },

      adjustOwnedQuantity: (card, delta) => {
        if (delta === 0) return;
        const key = getCardCollectionKey(card);
        set((state) => {
          const current = state.items[key]?.ownedQuantity ?? 0;
          return {
            items: applyQuantityUpdate(state.items, card, current + delta),
          };
        });
      },

      clearCollection: () => {
        set({ items: {} });
      },
    }),
    {
      name: COLLECTION_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      merge: (persistedState, currentState) => {
        if (typeof persistedState !== 'object' || persistedState === null) {
          return currentState;
        }
        const persisted = persistedState as Partial<CollectionStoreState>;
        const items =
          persisted.items && typeof persisted.items === 'object' ? persisted.items : {};
        return {
          ...currentState,
          items,
        };
      },
    },
  ),
);
