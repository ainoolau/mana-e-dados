import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_USD_TO_BRL_RATE, PRICE_STORAGE_KEY, usePriceStore } from './usePriceStore';

describe('usePriceStore', () => {
  beforeEach(() => {
    localStorage.clear();
    usePriceStore.setState({
      prices: {},
      usdToBrlRate: DEFAULT_USD_TO_BRL_RATE,
    });
  });

  it('saves and clears manual prices and persists to localStorage', () => {
    const store = usePriceStore.getState();
    store.setManualPrice('arc lightning::1', 12.346);

    const saved = usePriceStore.getState().prices['arc lightning::1'];
    expect(saved?.usd).toBe(12.35);
    expect(saved?.source).toBe('manual');

    const raw = localStorage.getItem(PRICE_STORAGE_KEY);
    expect(raw).toContain('arc lightning::1');

    usePriceStore.getState().setManualPrice('arc lightning::1', 0);
    expect(usePriceStore.getState().prices['arc lightning::1']).toBeUndefined();
  });

  it('merges API prices without overwriting user manual prices', () => {
    usePriceStore.getState().setManualPrice('fyendal spring tunic::np', 99.5);

    const updatedCount = usePriceStore.getState().mergeApiPrices(
      {
        'fyendal spring tunic::np': 140,
        'arc lightning::1': 3.75,
        'invalid card::1': -2,
      },
      '2026-01-01T12:00:00.000Z',
    );

    expect(updatedCount).toBe(1);
    const prices = usePriceStore.getState().prices;
    expect(prices['fyendal spring tunic::np']?.usd).toBe(99.5);
    expect(prices['fyendal spring tunic::np']?.source).toBe('manual');
    expect(prices['arc lightning::1']?.usd).toBe(3.75);
    expect(prices['arc lightning::1']?.source).toBe('api');
    expect(prices['invalid card::1']).toBeUndefined();
  });

  it('clamps USD to BRL rate within safe bounds', () => {
    usePriceStore.getState().setUsdToBrlRate(6.15);
    expect(usePriceStore.getState().usdToBrlRate).toBe(6.15);

    usePriceStore.getState().setUsdToBrlRate(0.1);
    expect(usePriceStore.getState().usdToBrlRate).toBe(1);

    usePriceStore.getState().setUsdToBrlRate(999);
    expect(usePriceStore.getState().usdToBrlRate).toBe(50);
  });
});
