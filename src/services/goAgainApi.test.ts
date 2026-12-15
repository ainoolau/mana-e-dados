import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FabCard } from '../types/fab';
import {
  ALL_HEROES_CACHE_KEY,
  buildGoAgainUrl,
  buildQueryCacheKey,
  CARD_CATALOG_CACHE_KEY,
  fetchAllHeroes,
  filterCatalogLocally,
  normalizeGoAgainPayload,
  searchCards,
} from './goAgainApi';

const memoryIdb = new Map<string, unknown>();

vi.mock('idb-keyval', () => ({
  get: vi.fn(async (key: string) => memoryIdb.get(key)),
  set: vi.fn(async (key: string, value: unknown) => {
    memoryIdb.set(key, value);
  }),
}));

describe('goAgainApi', () => {
  beforeEach(() => {
    memoryIdb.clear();
    vi.restoreAllMocks();
  });

  it('builds URL with expected query params including class and legal_in', () => {
    const url = buildGoAgainUrl({
      name: 'Command',
      cardClass: 'Guardian',
      pitch: 1,
      legalIn: 'cc',
    });

    const parsed = new URL(url);
    expect(parsed.origin + parsed.pathname).toBe('https://api.goagain.dev/v1/cards');
    expect(parsed.searchParams.get('name')).toBe('Command');
    expect(parsed.searchParams.get('class')).toBe('Guardian');
    expect(parsed.searchParams.get('pitch')).toBe('1');
    expect(parsed.searchParams.get('legal_in')).toBe('cc');
  });

  it('defensively normalizes arrays, { data }, and { cards } payloads without any', () => {
    const rawArrayPayload: unknown = [
      {
        id: 'c-1',
        name: 'Spinal Crush',
        pitch: '1',
        cost: '5',
        power: 9,
        defense: 3,
        classes: ['Guardian'],
        types: ['Action', 'Attack'],
        functional_text: 'Crush - Discard a card.',
        legalities: { classic_constructed: true, blitz: true, living_legend: false },
      },
      { invalid: true },
    ];

    const fromArray = normalizeGoAgainPayload(rawArrayPayload);
    expect(fromArray).toHaveLength(1);
    expect(fromArray[0]).toEqual({
      id: 'c-1',
      name: 'Spinal Crush',
      pitch: 1,
      cost: 5,
      power: 9,
      defense: 3,
      classes: ['Guardian'],
      types: ['Action', 'Attack'],
      rulesText: 'Crush - Discard a card.',
      legalities: ['cc', 'blitz'],
      imageUrl: undefined,
    });

    const fromData = normalizeGoAgainPayload({
      data: [{ unique_id: 'c-2', name: 'Pummel', pitch: 2, legal_in: ['cc', 'll'] }],
    });
    expect(fromData[0]?.id).toBe('c-2');
    expect(fromData[0]?.legalities).toEqual(['cc', 'll']);

    const fromCards = normalizeGoAgainPayload({
      cards: [{ id: 'c-3', name: 'Tunic', pitch: null, text: 'Resource.' }],
    });
    expect(fromCards[0]?.rulesText).toBe('Resource.');

    const fromRealGoAgainHero = normalizeGoAgainPayload({
      data: [
        {
          unique_id: 'aurora-1',
          name: 'Aurora',
          health: '20',
          types: ['Elemental', 'Runeblade', 'Hero', 'Young'],
          functional_text_plain: 'Essence of Lightning',
          blitz_legal: true,
          cc_legal: false,
          printings: [
            {
              image_url: 'https://d2wlb52bya4y8z.cloudfront.net/media/cards/large/AUA001-RF.webp',
              tcgplayer_url: 'https://www.tcgplayer.com/product/577174',
            },
          ],
        },
      ],
    });
    expect(fromRealGoAgainHero[0]?.health).toBe(20);
    expect(fromRealGoAgainHero[0]?.legalities).toEqual(['blitz']);
    expect(fromRealGoAgainHero[0]?.imageUrl).toContain('AUA001-RF.webp');
    expect(fromRealGoAgainHero[0]?.tcgplayerUrl).toBe('https://www.tcgplayer.com/product/577174');
  });

  it('caches query results and merges into catalog on successful fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            id: 'cnc-1',
            name: 'Command and Conquer',
            pitch: 1,
            cost: 2,
            power: 6,
            defense: 3,
            classes: ['Generic'],
            types: ['Action', 'Attack'],
            functional_text: 'Cannot be defended by defense reactions.',
            legalities: ['cc', 'blitz', 'll'],
          },
        ],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const query = { name: 'Command', legalIn: 'cc' as const };
    const result = await searchCards(query);

    expect(result.fromCache).toBe(false);
    expect(result.offlineFallback).toBe(false);
    expect(result.cards).toHaveLength(1);
    expect(memoryIdb.get(buildQueryCacheKey(query))).toHaveLength(1);
    expect(memoryIdb.get(CARD_CATALOG_CACHE_KEY)).toHaveLength(1);
  });

  it('falls back to exact query cache when network fails', async () => {
    const query = { name: 'Anothos', cardClass: 'Guardian' };
    const cachedCard: FabCard = {
      id: 'anothos-1',
      name: 'Anothos',
      pitch: null,
      cost: null,
      power: 4,
      defense: null,
      classes: ['Guardian'],
      types: ['Weapon', 'Hammer'],
      rulesText: 'Once per Turn Action',
      legalities: ['cc', 'blitz'],
    };

    memoryIdb.set(buildQueryCacheKey(query), [cachedCard]);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    const result = await searchCards(query);
    expect(result).toEqual({
      cards: [cachedCard],
      total: 1,
      fromCache: true,
      offlineFallback: true,
    });
  });

  it('falls back to local catalog filtering when offline and exact query is not cached', async () => {
    const catalog: FabCard[] = [
      {
        id: 'card-red',
        name: 'Tear Asunder',
        pitch: 3,
        cost: 2,
        power: null,
        defense: 3,
        classes: ['Guardian'],
        types: ['Action'],
        rulesText: 'Dominate',
        legalities: ['cc', 'blitz'],
      },
      {
        id: 'card-ninja',
        name: 'Snatch',
        pitch: 1,
        cost: 0,
        power: 4,
        defense: 2,
        classes: ['Generic'],
        types: ['Action', 'Attack'],
        rulesText: 'Hit: Draw a card.',
        legalities: ['blitz'],
      },
    ];

    memoryIdb.set(CARD_CATALOG_CACHE_KEY, catalog);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));

    const result = await searchCards({
      cardClass: 'Guardian',
      pitch: 3,
      legalIn: 'cc',
    });

    expect(result.fromCache).toBe(true);
    expect(result.offlineFallback).toBe(true);
    expect(result.cards.map((c) => c.id)).toEqual(['card-red']);
    expect(filterCatalogLocally(catalog, { name: 'snatch' })).toHaveLength(1);
  });

  it('returns empty offline fallback when network fails and IndexedDB has no cache', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Offline')));

    const result = await searchCards({ name: 'Fyendal' });
    expect(result).toEqual({
      cards: [],
      total: 0,
      fromCache: false,
      offlineFallback: true,
    });
  });

  it('paginates and caches all heroes automatically from GoAgain API', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        total: 2,
        data: [
          {
            unique_id: 'h-katsu',
            name: 'Katsu',
            health: '20',
            types: ['Ninja', 'Hero', 'Young'],
            printings: [{ image_url: 'https://example.com/katsu.png' }],
          },
          {
            unique_id: 'h-aurora',
            name: 'Aurora',
            health: '20',
            types: ['Elemental', 'Runeblade', 'Hero', 'Young'],
            printings: [{ image_url: 'https://example.com/aurora.webp' }],
          },
        ],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const firstLoad = await fetchAllHeroes();
    expect(firstLoad.fromCache).toBe(false);
    expect(firstLoad.heroes.map((h) => h.name)).toEqual(['Aurora', 'Katsu']);
    expect(memoryIdb.has(ALL_HEROES_CACHE_KEY)).toBe(true);

    const secondLoad = await fetchAllHeroes();
    expect(secondLoad.fromCache).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
