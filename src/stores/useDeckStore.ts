import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  countSectionCards,
  getDeckFormatLimits,
  inferCardDeckSection,
} from '../domain/deckMath';
import { deleteRemoteRecord } from '../services/cloudSync';
import type { DeckCardEntry, DeckSection, FabCard, FabDeck } from '../types/fab';

export const DECKS_STORAGE_KEY = 'mana-e-dados-decks-v1';

export interface DeckMetaUpdates {
  name?: string;
  format?: 'cc' | 'blitz';
}

export interface FullDeckDraft {
  name: string;
  format: 'cc' | 'blitz';
  hero: FabCard | null;
  equipment: DeckCardEntry[];
  mainDeck: DeckCardEntry[];
  sideboard: DeckCardEntry[];
  sourceUrl?: string;
  guideNotes?: string;
}

export interface DeckGuideUpdates {
  sourceUrl?: string;
  guideNotes?: string;
}

export interface DeckStoreState {
  decks: FabDeck[];
  activeDeckId: string | null;
  createDeck: (name: string, format: 'cc' | 'blitz') => string;
  importFullDeck: (draft: FullDeckDraft) => string;
  selectDeck: (id: string | null) => void;
  updateDeckMeta: (id: string, updates: DeckMetaUpdates) => void;
  updateDeckGuide: (id: string, updates: DeckGuideUpdates) => void;
  duplicateDeck: (id: string) => string | null;
  deleteDeck: (id: string) => void;
  setDeckHero: (deckId: string, card: FabCard | null) => void;
  addCardToDeck: (deckId: string, card: FabCard, section?: DeckSection) => void;
  adjustCardQuantity: (
    deckId: string,
    section: 'equipment' | 'mainDeck' | 'sideboard',
    cardId: string,
    delta: number,
  ) => void;
  moveCardSection: (
    deckId: string,
    from: 'mainDeck' | 'sideboard',
    to: 'mainDeck' | 'sideboard',
    cardId: string,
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
          sideboard: [],
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          decks: [newDeck, ...state.decks],
          activeDeckId: id,
        }));

        return id;
      },

      importFullDeck: (draft) => {
        const id = generateDeckId();
        const now = new Date().toISOString();
        const trimmedName = draft.name.trim() || 'Deck Importado';
        const trimmedSourceUrl = draft.sourceUrl?.trim();
        const trimmedNotes = draft.guideNotes;

        const importedDeck: FabDeck = {
          id,
          name: trimmedName,
          format: draft.format,
          hero: cloneCard(draft.hero),
          equipment: cloneEntries(draft.equipment),
          mainDeck: cloneEntries(draft.mainDeck),
          sideboard: cloneEntries(draft.sideboard),
          ...(trimmedSourceUrl ? { sourceUrl: trimmedSourceUrl } : {}),
          ...(trimmedNotes !== undefined && trimmedNotes.length > 0
            ? { guideNotes: trimmedNotes }
            : {}),
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          decks: [importedDeck, ...state.decks],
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

      updateDeckGuide: (id, updates) => {
        const now = new Date().toISOString();
        set((state) => ({
          decks: state.decks.map((deck) => {
            if (deck.id !== id) return deck;
            const nextSourceUrl =
              updates.sourceUrl !== undefined
                ? updates.sourceUrl.trim() || undefined
                : deck.sourceUrl;
            const nextGuideNotes =
              updates.guideNotes !== undefined ? updates.guideNotes : deck.guideNotes;

            const updatedDeck: FabDeck = {
              ...deck,
              updatedAt: now,
            };

            if (nextSourceUrl) {
              updatedDeck.sourceUrl = nextSourceUrl;
            } else {
              delete updatedDeck.sourceUrl;
            }

            if (nextGuideNotes !== undefined && nextGuideNotes.length > 0) {
              updatedDeck.guideNotes = nextGuideNotes;
            } else {
              delete updatedDeck.guideNotes;
            }

            return updatedDeck;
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
          sideboard: cloneEntries(source.sideboard ?? []),
          ...(source.sourceUrl ? { sourceUrl: source.sourceUrl } : {}),
          ...(source.guideNotes ? { guideNotes: source.guideNotes } : {}),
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
        void deleteRemoteRecord('decks', 'id', id);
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

            const existingEntries = deck[targetSection] ?? [];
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

            const currentEntries = deck[section] ?? [];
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

      moveCardSection: (deckId, from, to, cardId) => {
        if (from === to) return;
        const now = new Date().toISOString();

        set((state) => ({
          decks: state.decks.map((deck) => {
            if (deck.id !== deckId) return deck;

            const sourceEntries = deck[from] ?? [];
            const sourceEntry = sourceEntries.find((entry) => entry.card.id === cardId);
            if (!sourceEntry || sourceEntry.quantity <= 0) {
              return deck;
            }

            const nextSource = sourceEntries
              .map((entry) =>
                entry.card.id === cardId ? { ...entry, quantity: entry.quantity - 1 } : entry,
              )
              .filter((entry) => entry.quantity > 0);

            const targetEntries = deck[to] ?? [];
            const hasInTarget = targetEntries.some((entry) => entry.card.id === cardId);
            const nextTarget = hasInTarget
              ? targetEntries.map((entry) =>
                  entry.card.id === cardId ? { ...entry, quantity: entry.quantity + 1 } : entry,
                )
              : [...targetEntries, { card: cloneCard(sourceEntry.card) ?? sourceEntry.card, quantity: 1 }];

            return {
              ...deck,
              [from]: nextSource,
              [to]: nextTarget,
              updatedAt: now,
            };
          }),
        }));
      },
    }),
    {
      name: DECKS_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      merge: (persistedState, currentState) => {
        if (typeof persistedState !== 'object' || persistedState === null) {
          return currentState;
        }

        const persisted = persistedState as Partial<DeckStoreState>;
        const rawDecks = Array.isArray(persisted.decks) ? persisted.decks : currentState.decks;
        const normalizedDecks = rawDecks.map((deck) => ({
          ...deck,
          equipment: Array.isArray(deck.equipment) ? deck.equipment : [],
          mainDeck: Array.isArray(deck.mainDeck) ? deck.mainDeck : [],
          sideboard: Array.isArray(deck.sideboard) ? deck.sideboard : [],
        }));

        return {
          ...currentState,
          ...persisted,
          decks: normalizedDecks,
        };
      },
    },
  ),
);
