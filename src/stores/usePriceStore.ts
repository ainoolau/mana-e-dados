import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { type CardPriceEntry, roundUsd } from '../domain/deckPricing';

export const PRICE_STORAGE_KEY = 'grimorio-fab-prices-v1';
export const DEFAULT_USD_TO_BRL_RATE = 5.8;

export interface PriceStoreState {
  prices: Record<string, CardPriceEntry>;
  usdToBrlRate: number;
  setManualPrice: (cardKey: string, usd: number) => void;
  clearPrice: (cardKey: string) => void;
  mergeApiPrices: (entries: Record<string, number>, updatedAt?: string) => number;
  setUsdToBrlRate: (rate: number) => void;
}

/**
 * Persists per-card USD prices (from TCGplayer API or manual edits) and BRL reference rate locally.
 */
export const usePriceStore = create<PriceStoreState>()(
  persist(
    (set, get) => ({
      prices: {},
      usdToBrlRate: DEFAULT_USD_TO_BRL_RATE,

      setManualPrice: (cardKey, usd) => {
        const normalizedKey = cardKey.trim();
        if (!normalizedKey) return;

        const safeUsd = roundUsd(usd);
        set((state) => {
          const next = { ...state.prices };
          if (safeUsd <= 0) {
            delete next[normalizedKey];
          } else {
            next[normalizedKey] = {
              usd: safeUsd,
              source: 'manual',
              updatedAt: new Date().toISOString(),
            };
          }
          return { prices: next };
        });
      },

      clearPrice: (cardKey) => {
        const normalizedKey = cardKey.trim();
        if (!normalizedKey) return;
        set((state) => {
          if (!(normalizedKey in state.prices)) return state;
          const next = { ...state.prices };
          delete next[normalizedKey];
          return { prices: next };
        });
      },

      mergeApiPrices: (entries, updatedAt) => {
        const timestamp = updatedAt ?? new Date().toISOString();
        const current = get().prices;
        const next = { ...current };
        let updatedCount = 0;

        for (const [rawKey, rawUsd] of Object.entries(entries)) {
          const key = rawKey.trim();
          const safeUsd = roundUsd(rawUsd);
          if (!key || safeUsd <= 0) continue;

          // Never overwrite user-entered manual prices with API estimates.
          if (current[key]?.source === 'manual') continue;

          next[key] = {
            usd: safeUsd,
            source: 'api',
            updatedAt: timestamp,
          };
          updatedCount += 1;
        }

        if (updatedCount > 0) {
          set({ prices: next });
        }
        return updatedCount;
      },

      setUsdToBrlRate: (rate) => {
        if (!Number.isFinite(rate)) return;
        const clamped = Math.min(50, Math.max(1, Math.round(rate * 100) / 100));
        set({ usdToBrlRate: clamped });
      },
    }),
    {
      name: PRICE_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        prices: state.prices,
        usdToBrlRate: state.usdToBrlRate,
      }),
    },
  ),
);
