import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  countSectionCards,
  type DeckSection,
  getDeckFormatLimits,
  inferCardDeckSection,
} from '../domain/deckMath';
import type { DeckCardEntry, FabCard, FabDeck } from '../types/fab';

export const DECKS_STORAGE_KEY = 'mana-e-dados-decks-v1';

export interface DeckMetaUpdates {
  name?: string;
  format?: 'cc' | 'blitz';
}

export interface DeckStoreState {
  decks: FabDeck[];
  activeDeckId: string | null;
  createDeck: (name: string, format: 'cc' | 'blitz') => string;
  selectDeck: (id: string | null) => void;
  updateDeckMeta: (id: string, updates: DeckMetaUpdates) => void;
  duplicateDeck: (id: string) => string | null;
  deleteDeck: (id: string) => void;
  setDeckHero: (deckId: string, card: FabCard | null) => void;
  addCardToDeck: (deckId: string, card: FabCard, section?: DeckSection) => void;
  adjustCardQuantity: (
    deckId: string,
    section: 'equipment' | 'mainDeck',
    cardId: string,
    delta: number,
  ) => void;
}

function generateDeckId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `deck-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function cloneEntries(entries: DeckCardEntry[]): DeckCardEntry[] {
  return entries.map((entry) => ({
    card: { ...entry.card, classes: [...entry.card.classes], types: [...entry.card.types], legalities: [...entry.card.legalities] },
    quantity: entry.quantity,
  }));
}

function cloneCard(card: FabCard | null): FabCard | null {
  if (!card) return null;
  return {
    ...card,
    classes: [...card.classes],
    types: [...card.types],
    legalities: [...card.legalities],
  };
}

/**
 * Zustand store managing local Flesh and Blood decks with Hero, Equipment, and Main Deck sections.
 */
export const useDeckStore = create<DeckStoreState>()(
  persist(
    (set, get) => ({
      decks: [],
      activeDeckId: null,

      createDeck: (name, format) => {
        const id = generateDeckId();
        const now = new Date().toISOString();
        const trimmedName = name.trim() || 'Novo Deck';

        const newDeck: FabDeck = {
          id,
          name: trimmedName,
          format,
          hero: null,
          equipment: [],
          mainDeck: [],
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          decks: [newDeck, ...state.decks],
          activeDeckId: id,
        }));

        return id;
      },

      selectDeck: (id) => {
        if (id === null) {
          set({ activeDeckId: null });
          return;
        }
        const exists = get().decks.some((deck) => deck.id === id);
        if (exists) {
          set({ activeDeckId: id });
        }
      },

      updateDeckMeta: (id, updates) => {
        const now = new Date().toISOString();
        set((state) => ({
          decks: state.decks.map((deck) => {
            if (deck.id !== id) return deck;
            const nextName =
              updates.name !== undefined ? updates.name.trim() || deck.name : deck.name;
            const nextFormat = updates.format ?? deck.format;
            return {
              ...deck,
              name: nextName,
              format: nextFormat,
              updatedAt: now,
            };
          }),
        }));
      },

      duplicateDeck: (id) => {
        const source = get().decks.find((deck) => deck.id === id);
        if (!source) {
          return null;
        }

        const copyId = generateDeckId();
        const now = new Date().toISOString();
        const duplicated: FabDeck = {
          id: copyId,
          name: `${source.name} (Cópia)`,
          format: source.format,
          hero: cloneCard(source.hero),
          equipment: cloneEntries(source.equipment),
          mainDeck: cloneEntries(source.mainDeck),
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          decks: [duplicated, ...state.decks],
          activeDeckId: copyId,
        }));

        return copyId;
      },

      deleteDeck: (id) => {
        set((state) => {
          const remaining = state.decks.filter((deck) => deck.id !== id);
          const nextActiveId =
            state.activeDeckId === id ? (remaining[0]?.id ?? null) : state.activeDeckId;
          return {
            decks: remaining,
            activeDeckId: nextActiveId,
          };
        });
      },

      setDeckHero: (deckId, card) => {
        const now = new Date().toISOString();
        set((state) => ({
          decks: state.decks.map((deck) =>
            deck.id === deckId ? { ...deck, hero: card, updatedAt: now } : deck,
          ),
        }));
      },

      addCardToDeck: (deckId, card, section) => {
        const targetSection = section ?? inferCardDeckSection(card);
        const now = new Date().toISOString();

        set((state) => ({
          decks: state.decks.map((deck) => {
            if (deck.id !== deckId) return deck;

            if (targetSection === 'hero') {
              return { ...deck, hero: card, updatedAt: now };
            }

            if (targetSection === 'equipment') {
              const maxEquipment = getDeckFormatLimits(deck.format).maxEquipment;
              const currentEquipmentCount = countSectionCards(deck.equipment);
              if (currentEquipmentCount >= maxEquipment) {
                return deck;
              }
            }

            const existingEntries = deck[targetSection];
            const existingIndex = existingEntries.findIndex(
              (entry) => entry.card.id === card.id,
            );

            const nextEntries =
              existingIndex >= 0
                ? existingEntries.map((entry, idx) =>
                    idx === existingIndex
                      ? { ...entry, quantity: entry.quantity + 1 }
                      : entry,
                  )
                : [...existingEntries, { card, quantity: 1 }];

            return {
              ...deck,
              [targetSection]: nextEntries,
              updatedAt: now,
            };
          }),
        }));
      },

      adjustCardQuantity: (deckId, section, cardId, delta) => {
        if (delta === 0) return;
        const now = new Date().toISOString();

        set((state) => ({
          decks: state.decks.map((deck) => {
            if (deck.id !== deckId) return deck;

            const currentEntries = deck[section];
            let effectiveDelta = delta;

            if (section === 'equipment' && delta > 0) {
              const maxEquipment = getDeckFormatLimits(deck.format).maxEquipment;
              const currentCount = countSectionCards(currentEntries);
              const availableSlots = Math.max(0, maxEquipment - currentCount);
              if (availableSlots === 0) {
                return deck;
              }
              effectiveDelta = Math.min(delta, availableSlots);
            }

            const nextEntries = currentEntries
              .map((entry) =>
                entry.card.id === cardId
                  ? { ...entry, quantity: entry.quantity + effectiveDelta }
                  : entry,
              )
              .filter((entry) => entry.quantity > 0);

            return {
              ...deck,
              [section]: nextEntries,
              updatedAt: now,
            };
          }),
        }));
      },
    }),
    {
      name: DECKS_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
