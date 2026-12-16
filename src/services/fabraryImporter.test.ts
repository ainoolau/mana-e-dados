import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ParsedFabraryDeck } from '../domain/fabraryParser';
import { fetchFabraryMetadata, resolveFabraryDeck } from './fabraryImporter';
import * as goAgainApi from './goAgainApi';

describe('fabraryImporter', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects invalid Fabrary URLs before hitting the network', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    await expect(
      fetchFabraryMetadata('https://evil.com/decks/01J9ABC123XYZ'),
    ).rejects.toThrow('Link inválido');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('fetches and normalizes metadata from /api/import-fabrary', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          deckId: '01J9ABC123XYZ',
          sourceUrl: 'https://fabrary.net/decks/01J9ABC123XYZ',
          name: 'Aurora Tempo',
          format: 'cc',
          heroName: 'Aurora, Legacy of Tempest',
          needsTextExport: true,
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        },
      ),
    );

    const preview = await fetchFabraryMetadata(
      'https://fabrary.net/decks/01J9ABC123XYZ?tab=overview',
    );
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/import-fabrary?url=https%3A%2F%2Ffabrary.net%2Fdecks%2F01J9ABC123XYZ',
      expect.objectContaining({ method: 'GET' }),
    );
    expect(preview).toEqual({
      deckId: '01J9ABC123XYZ',
      sourceUrl: 'https://fabrary.net/decks/01J9ABC123XYZ',
      name: 'Aurora Tempo',
      format: 'cc',
      heroName: 'Aurora, Legacy of Tempest',
      needsTextExport: true,
    });
  });

  it('resolves cards via GoAgain API and builds clean offline fallbacks when missing', async () => {
    vi.spyOn(goAgainApi, 'searchCards').mockImplementation(async (query) => {
      if (query.name === 'Aurora, Legacy of Tempest') {
        return {
          cards: [
            {
              id: 'aurora-hero',
              name: 'Aurora, Legacy of Tempest',
              pitch: null,
              cost: null,
              power: null,
              defense: null,
              health: 40,
              classes: ['Runeblade', 'Lightning'],
              types: ['Hero'],
              rulesText: 'Once per Turn Action...',
              legalities: ['cc'],
              imageUrl: 'https://example.com/aurora.webp',
            },
          ],
          total: 1,
          fromCache: false,
          offlineFallback: false,
        };
      }

      if (query.name === 'Arc Lightning') {
        return {
          cards: [
            {
              id: 'arc-lightning-yellow',
              name: 'Arc Lightning',
              pitch: 2,
              cost: 0,
              power: null,
              defense: 2,
              classes: ['Lightning'],
              types: ['Action'],
              rulesText: '',
              legalities: ['cc', 'blitz'],
            },
          ],
          total: 1,
          fromCache: false,
          offlineFallback: false,
        };
      }

      return {
        cards: [],
        total: 0,
        fromCache: false,
        offlineFallback: true,
      };
    });

    const parsed: ParsedFabraryDeck = {
      name: 'Aurora CC',
      format: 'cc',
      sourceUrl: 'https://fabrary.net/decks/01J9ABC123XYZ',
      cards: [
        { name: 'Aurora, Legacy of Tempest', pitch: null, quantity: 1, section: 'hero' },
        { name: 'Crown of Dominion', pitch: null, quantity: 1, section: 'equipment' },
        { name: 'Arc Lightning', pitch: 2, quantity: 3, section: 'mainDeck' },
        { name: 'Sink Below', pitch: 1, quantity: 2, section: 'sideboard' },
      ],
    };

    const progressCalls: Array<[number, number]> = [];
    const draft = await resolveFabraryDeck(parsed, (done, total) => {
      progressCalls.push([done, total]);
    });

    expect(progressCalls[0]).toEqual([0, 4]);
    expect(progressCalls[progressCalls.length - 1]).toEqual([4, 4]);
    expect(draft.hero?.id).toBe('aurora-hero');
    expect(draft.equipment).toHaveLength(1);
    expect(draft.equipment[0]?.card.id).toBe('fabrary-crown-of-dominion-np');
    expect(draft.mainDeck).toHaveLength(1);
    expect(draft.mainDeck[0]?.card.id).toBe('arc-lightning-yellow');
    expect(draft.mainDeck[0]?.quantity).toBe(3);
    expect(draft.sideboard).toHaveLength(1);
    expect(draft.sideboard[0]?.card.pitch).toBe(1);
    expect(draft.sideboard[0]?.quantity).toBe(2);
    expect(draft.unresolvedCount).toBe(2);
  });
});
