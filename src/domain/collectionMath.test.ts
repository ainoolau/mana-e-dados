import { describe, expect, it } from 'vitest';
import type { FabCard, FabDeck } from '../types/fab';
import {
  calculateDeckCompletion,
  formatMissingShoppingList,
  getCardCollectionKey,
} from './collectionMath';

function makeCard(overrides: Partial<FabCard> = {}): FabCard {
  return {
    id: overrides.id ?? 'card-1',
    name: overrides.name ?? 'Arc Lightning',
    pitch: overrides.pitch !== undefined ? overrides.pitch : 2,
    cost: 0,
    power: null,
    defense: 2,
    classes: ['Runeblade'],
    types: overrides.types ?? ['Action'],
    rulesText: '',
    legalities: ['cc', 'blitz'],
  };
}

function makeDeck(overrides: Partial<FabDeck> = {}): FabDeck {
  return {
    id: overrides.id ?? 'deck-1',
    name: overrides.name ?? 'Aurora CC',
    format: overrides.format ?? 'cc',
    hero: overrides.hero !== undefined ? overrides.hero : null,
    equipment: overrides.equipment ?? [],
    mainDeck: overrides.mainDeck ?? [],
    sideboard: overrides.sideboard ?? [],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('collectionMath', () => {
  it('builds normalized collection keys from card name and pitch', () => {
    expect(getCardCollectionKey({ name: '  Arc Lightning ', pitch: 2 })).toBe('arc lightning::2');
    expect(getCardCollectionKey({ name: 'Crown of Providence', pitch: null })).toBe(
      'crown of providence::np',
    );
  });

  it('calculates completion across hero, equipment, mainDeck, and sideboard while capping excess copies', () => {
    const hero = makeCard({ id: 'hero-1', name: 'Aurora, Shooting Star', pitch: null, types: ['Hero'] });
    const crown = makeCard({ id: 'eq-1', name: 'Crown of Providence', pitch: null, types: ['Equipment'] });
    const arc = makeCard({ id: 'main-1', name: 'Arc Lightning', pitch: 2 });
    const arcAltPrint = makeCard({ id: 'main-1b', name: 'Arc Lightning', pitch: 2 });
    const sink = makeCard({ id: 'side-1', name: 'Sink Below', pitch: 1 });

    const deck = makeDeck({
      hero,
      equipment: [{ card: crown, quantity: 1 }],
      mainDeck: [{ card: arc, quantity: 2 }],
      sideboard: [
        { card: arcAltPrint, quantity: 1 },
        { card: sink, quantity: 3 },
      ],
    });

    const ownedByKey: Record<string, number> = {
      [getCardCollectionKey(hero)]: 1,
      [getCardCollectionKey(crown)]: 0,
      [getCardCollectionKey(arc)]: 10, // excess copies must cap at required (3)
      [getCardCollectionKey(sink)]: 1,
    };

    const result = calculateDeckCompletion(deck, ownedByKey);

    expect(result.totalRequired).toBe(8);
    expect(result.totalOwned).toBe(5); // 1 hero + 0 crown + 3 arc + 1 sink
    expect(result.totalMissing).toBe(3); // 1 crown + 2 sink
    expect(result.completionPercent).toBe(63);
    expect(result.items).toHaveLength(4);
    expect(result.missingItems.map((item) => ({ name: item.card.name, missing: item.missing }))).toEqual([
      { name: 'Crown of Providence', missing: 1 },
      { name: 'Sink Below', missing: 2 },
    ]);
  });

  it('handles empty decks cleanly with 0% completion', () => {
    const result = calculateDeckCompletion(makeDeck(), {});
    expect(result).toEqual({
      totalRequired: 0,
      totalOwned: 0,
      totalMissing: 0,
      completionPercent: 0,
      items: [],
      missingItems: [],
    });
  });

  it('formats missing shopping list with Portuguese pitch labels', () => {
    const arc = makeCard({ id: 'arc', name: 'Arc Lightning', pitch: 2 });
    const sink = makeCard({ id: 'sink', name: 'Sink Below', pitch: 1 });
    const blue = makeCard({ id: 'blue', name: 'Channel Lightning Valley', pitch: 3 });
    const crown = makeCard({ id: 'crown', name: 'Crown of Providence', pitch: null });

    const deck = makeDeck({
      name: 'Aurora Blitz',
      equipment: [{ card: crown, quantity: 1 }],
      mainDeck: [
        { card: arc, quantity: 2 },
        { card: sink, quantity: 1 },
      ],
      sideboard: [{ card: blue, quantity: 2 }],
    });

    const { missingItems } = calculateDeckCompletion(deck, {});
    const text = formatMissingShoppingList(deck.name, missingItems);

    expect(text).toBe(
      [
        'Lista de compras — Aurora Blitz',
        '1x Crown of Providence',
        '2x Arc Lightning (Pitch 2 - Amarelo)',
        '1x Sink Below (Pitch 1 - Vermelho)',
        '2x Channel Lightning Valley (Pitch 3 - Azul)',
      ].join('\n'),
    );

    expect(formatMissingShoppingList('Aurora Blitz', [])).toBe(
      'Aurora Blitz: Deck completo (nenhuma carta faltando).',
    );
  });
});
