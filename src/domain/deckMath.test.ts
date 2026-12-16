import { describe, expect, it } from 'vitest';
import type { DeckCardEntry, FabCard, FabDeck } from '../types/fab';
import {
  calculatePitchCurve,
  countSectionCards,
  getDeckFormatLimits,
  inferCardDeckSection,
  validateDeck,
} from './deckMath';

function createCard(overrides: Partial<FabCard> = {}): FabCard {
  return {
    id: overrides.id ?? 'card-1',
    name: overrides.name ?? 'Command and Conquer',
    pitch: overrides.pitch !== undefined ? overrides.pitch : 1,
    cost: overrides.cost !== undefined ? overrides.cost : 2,
    power: overrides.power !== undefined ? overrides.power : 6,
    defense: overrides.defense !== undefined ? overrides.defense : 3,
    classes: overrides.classes ?? ['Generic'],
    types: overrides.types ?? ['Action', 'Attack'],
    rulesText: overrides.rulesText ?? '',
    legalities: overrides.legalities ?? ['cc', 'blitz'],
    imageUrl: overrides.imageUrl,
  };
}

function createDeck(overrides: Partial<FabDeck> = {}): FabDeck {
  return {
    id: overrides.id ?? 'deck-1',
    name: overrides.name ?? 'Bravo CC',
    format: overrides.format ?? 'cc',
    hero:
      overrides.hero !== undefined
        ? overrides.hero
        : createCard({
            id: 'hero-1',
            name: 'Bravo, Showstopper',
            pitch: null,
            types: ['Hero'],
            classes: ['Guardian'],
          }),
    equipment: overrides.equipment ?? [],
    mainDeck: overrides.mainDeck ?? [],
    sideboard: overrides.sideboard ?? [],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

function buildMainDeckEntries(totalCards: number, maxPerEntry = 3): DeckCardEntry[] {
  const entries: DeckCardEntry[] = [];
  let remaining = totalCards;
  let index = 1;

  while (remaining > 0) {
    const qty = Math.min(maxPerEntry, remaining);
    const pitch = ((index % 3) + 1) as 1 | 2 | 3;
    entries.push({
      card: createCard({
        id: `main-${index}`,
        name: `Card ${index}`,
        pitch,
      }),
      quantity: qty,
    });
    remaining -= qty;
    index += 1;
  }

  return entries;
}

describe('deckMath', () => {
  it('calculates pitch curve for pitch 1, 2, 3 and no-pitch cards', () => {
    const entries: DeckCardEntry[] = [
      { card: createCard({ id: 'p1', name: 'Red Strike', pitch: 1 }), quantity: 3 },
      { card: createCard({ id: 'p2', name: 'Yellow Strike', pitch: 2 }), quantity: 2 },
      { card: createCard({ id: 'p3', name: 'Blue Strike', pitch: 3 }), quantity: 4 },
      { card: createCard({ id: 'p0', name: 'Cracked Bauble', pitch: null }), quantity: 1 },
    ];

    expect(calculatePitchCurve(entries)).toEqual({
      pitch1: 3,
      pitch2: 2,
      pitch3: 4,
      noPitch: 1,
      totalMainDeck: 10,
    });
    expect(countSectionCards(entries)).toBe(10);
  });

  it('returns correct limits for CC and Blitz formats', () => {
    expect(getDeckFormatLimits('cc')).toEqual({
      minMainDeck: 60,
      maxEquipment: 11,
      maxCopiesPerCard: 3,
    });

    expect(getDeckFormatLimits('blitz')).toEqual({
      minMainDeck: 40,
      maxEquipment: 11,
      maxCopiesPerCard: 2,
    });
  });

  it('infers hero, equipment/weapon, and mainDeck sections from card types', () => {
    expect(
      inferCardDeckSection(createCard({ types: ['Hero'], classes: ['Warrior'] })),
    ).toBe('hero');
    expect(
      inferCardDeckSection(createCard({ types: ['Weapon', 'Sword', '1H'] })),
    ).toBe('equipment');
    expect(
      inferCardDeckSection(createCard({ types: ['Equipment', 'Head'] })),
    ).toBe('equipment');
    expect(
      inferCardDeckSection(createCard({ types: ['Action', 'Attack'] })),
    ).toBe('mainDeck');
  });

  it('validates a legal CC deck with 60 cards, hero, and <= 11 equipment', () => {
    const equipment: DeckCardEntry[] = [
      { card: createCard({ id: 'eq-1', name: 'Anothos', pitch: null, types: ['Weapon'] }), quantity: 1 },
      { card: createCard({ id: 'eq-2', name: 'Crown of Providence', pitch: null, types: ['Equipment', 'Head'] }), quantity: 1 },
    ];
    const deck = createDeck({
      format: 'cc',
      equipment,
      mainDeck: buildMainDeckEntries(60, 3),
    });

    const result = validateDeck(deck);
    expect(result.isValid).toBe(true);
    expect(result.hasHero).toBe(true);
    expect(result.equipmentCount).toBe(2);
    expect(result.mainDeckCount).toBe(60);
    expect(result.overCopyLimitCards).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it('rejects missing hero, over-11 equipment, under-40 blitz main deck, and >2 copies in Blitz', () => {
    const deck = createDeck({
      format: 'blitz',
      hero: null,
      equipment: [
        {
          card: createCard({ id: 'eq-1', name: 'Armor Piece', pitch: null, types: ['Equipment'] }),
          quantity: 12,
        },
      ],
      mainDeck: [
        { card: createCard({ id: 'c-1', name: 'Snatch', pitch: 1 }), quantity: 3 },
        ...buildMainDeckEntries(35, 2),
      ],
    });

    const result = validateDeck(deck);
    expect(result.isValid).toBe(false);
    expect(result.hasHero).toBe(false);
    expect(result.equipmentCount).toBe(12);
    expect(result.mainDeckCount).toBe(38);
    expect(result.minMainDeck).toBe(40);
    expect(result.overCopyLimitCards).toEqual(['Snatch']);
    expect(result.warnings.length).toBe(4);
  });

  it('flags CC decks exceeding 3 copies even across distinct printings of the same pitch', () => {
    const deck = createDeck({
      format: 'cc',
      mainDeck: [
        { card: createCard({ id: 'print-1', name: 'Sink Below', pitch: 1 }), quantity: 2 },
        { card: createCard({ id: 'print-2', name: 'Sink Below', pitch: 1 }), quantity: 2 },
        ...buildMainDeckEntries(56, 3),
      ],
    });

    const result = validateDeck(deck);
    expect(result.isValid).toBe(false);
    expect(result.overCopyLimitCards).toEqual(['Sink Below']);
  });

  it('computes sideboardCount, totalDeckCards, and handles missing sideboard defensively', () => {
    const legacyDeck = {
      ...createDeck({
        format: 'cc',
        equipment: [
          {
            card: createCard({ id: 'eq-1', name: 'Anothos', pitch: null, types: ['Weapon'] }),
            quantity: 1,
          },
        ],
        mainDeck: buildMainDeckEntries(60, 3),
      }),
    } as Partial<FabDeck> as FabDeck;
    delete (legacyDeck as { sideboard?: DeckCardEntry[] }).sideboard;

    const legacyResult = validateDeck(legacyDeck);
    expect(legacyResult.sideboardCount).toBe(0);
    expect(legacyResult.totalDeckCards).toBe(62);

    const deckWithSideboard = createDeck({
      format: 'cc',
      equipment: [
        {
          card: createCard({ id: 'eq-1', name: 'Anothos', pitch: null, types: ['Weapon'] }),
          quantity: 1,
        },
      ],
      mainDeck: buildMainDeckEntries(60, 3),
      sideboard: buildMainDeckEntries(12, 3),
    });

    const withSideResult = validateDeck(deckWithSideboard);
    expect(withSideResult.sideboardCount).toBe(12);
    expect(withSideResult.totalDeckCards).toBe(74);
    expect(withSideResult.warnings).toEqual([]);
  });

  it('adds an informative warning when CC card pool (excluding hero) exceeds 80 cards', () => {
    const deck = createDeck({
      format: 'cc',
      equipment: [
        {
          card: createCard({ id: 'eq-1', name: 'Anothos', pitch: null, types: ['Weapon'] }),
          quantity: 4,
        },
      ],
      mainDeck: buildMainDeckEntries(65, 3),
      sideboard: buildMainDeckEntries(12, 3),
    });

    const result = validateDeck(deck);
    expect(result.isValid).toBe(true);
    expect(result.totalDeckCards).toBe(82);
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toContain('81/80');
  });
});
