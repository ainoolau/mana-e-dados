import { describe, expect, it } from 'vitest';
import type { FabCard, FabDeck } from '../types/fab';
import { getCardCollectionKey } from './collectionMath';
import {
  buildCardMarketLinks,
  calculateDeckValuation,
  formatBrlEstimate,
  formatUsd,
} from './deckPricing';

function makeCard(overrides: Partial<FabCard> & { id: string; name: string }): FabCard {
  return {
    pitch: null,
    cost: null,
    power: null,
    defense: null,
    classes: ['Runeblade'],
    types: ['Action'],
    rulesText: '',
    legalities: ['cc'],
    ...overrides,
  };
}

describe('deckPricing domain math', () => {
  const hero = makeCard({ id: 'hero-aurora', name: 'Aurora, Shooting Star', types: ['Hero'] });
  const equip = makeCard({ id: 'eq-tunic', name: 'Fyendal Spring Tunic', types: ['Equipment'] });
  const mainRed = makeCard({ id: 'arc-red', name: 'Arc Lightning', pitch: 1 });
  const sideBlue = makeCard({ id: 'sink-blue', name: 'Sink Below', pitch: 3 });

  const sampleDeck: FabDeck = {
    id: 'deck-1',
    name: 'Aurora CC',
    format: 'cc',
    hero,
    equipment: [{ card: equip, quantity: 1 }],
    mainDeck: [{ card: mainRed, quantity: 3 }],
    sideboard: [{ card: sideBlue, quantity: 2 }],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  it('calculates total deck value, owned value, and missing cost across all 4 sections', () => {
    const heroKey = getCardCollectionKey(hero);
    const equipKey = getCardCollectionKey(equip);
    const mainKey = getCardCollectionKey(mainRed);
    const sideKey = getCardCollectionKey(sideBlue);

    const ownedByKey: Record<string, number> = {
      [heroKey]: 1,
      [mainKey]: 1, // owns 1 of 3
    };

    const pricesByKey = {
      [heroKey]: { usd: 2.5, source: 'api' as const, updatedAt: '2026-01-01T00:00:00.000Z' },
      [equipKey]: { usd: 110, source: 'manual' as const, updatedAt: '2026-01-01T00:00:00.000Z' },
      [mainKey]: { usd: 4.25, source: 'api' as const, updatedAt: '2026-01-01T00:00:00.000Z' },
      // sideBlue intentionally unpriced
    };

    const result = calculateDeckValuation(sampleDeck, ownedByKey, pricesByKey);

    // Total = 2.50 + 110.00 + (3 * 4.25 = 12.75) = 125.25
    expect(result.totalDeckUsd).toBe(125.25);
    // Owned = 2.50 + (1 * 4.25) = 6.75
    expect(result.ownedValueUsd).toBe(6.75);
    // Missing = 110.00 + (2 * 4.25 = 8.50) = 118.50
    expect(result.missingValueUsd).toBe(118.5);
    expect(result.pricedUniqueCount).toBe(3);
    expect(result.totalUniqueCount).toBe(4);
    expect(result.unpricedKeys).toEqual([sideKey]);
  });

  it('formats USD and BRL estimate strings cleanly in PT-BR', () => {
    expect(formatUsd(1234.5)).toBe('US$ 1.234,50');
    expect(formatUsd(0)).toBe('US$ 0,00');
    expect(formatBrlEstimate(100, 5.8)).toBe('~R$ 580,00');
  });

  it('builds LigaFAB and TCGplayer links preserving custom card.tcgplayerUrl when present', () => {
    const withCustomUrl = buildCardMarketLinks({
      name: 'Command and Conquer',
      tcgplayerUrl: 'https://www.tcgplayer.com/product/12345',
    });
    expect(withCustomUrl.ligaFabUrl).toContain('Command%20and%20Conquer');
    expect(withCustomUrl.tcgplayerUrl).toBe('https://www.tcgplayer.com/product/12345');

    const fallbackUrl = buildCardMarketLinks({ name: 'Arc Lightning' });
    expect(fallbackUrl.tcgplayerUrl).toContain('Arc%20Lightning');
  });
});
