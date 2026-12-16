import type { FabCard, FabDeck } from '../types/fab';
import { calculateDeckCompletion } from './collectionMath';

export type PriceSource = 'api' | 'manual';

export interface CardPriceEntry {
  usd: number;
  source: PriceSource;
  updatedAt: string;
}

export interface DeckPricedItem {
  key: string;
  card: FabCard;
  required: number;
  owned: number;
  missing: number;
  unitUsd: number | null;
  source: PriceSource | null;
  totalUsd: number;
  missingUsd: number;
}

export interface DeckValuationSummary {
  totalDeckUsd: number;
  ownedValueUsd: number;
  missingValueUsd: number;
  pricedUniqueCount: number;
  totalUniqueCount: number;
  unpricedKeys: string[];
  items: DeckPricedItem[];
}

export interface CardMarketLinks {
  ligaFabUrl: string;
  tcgplayerUrl: string;
}

/**
 * Rounds a USD value to two decimal places safely.
 */
export function roundUsd(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.round(value * 100) / 100;
}

function formatPtBrDecimal(amount: number): string {
  const safe = roundUsd(amount);
  const [wholePart, decimalPart] = safe.toFixed(2).split('.');
  const formattedWhole = (wholePart ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedWhole},${decimalPart ?? '00'}`;
}

/**
 * Formats a USD amount for PT-BR UI display (e.g. "US$ 1.250,50").
 */
export function formatUsd(amount: number): string {
  return `US$ ${formatPtBrDecimal(amount)}`;
}

/**
 * Formats an approximate BRL conversion from a USD amount and exchange rate.
 */
export function formatBrlEstimate(usdAmount: number, usdToBrlRate: number): string {
  const safeRate = Number.isFinite(usdToBrlRate) && usdToBrlRate > 0 ? usdToBrlRate : 5.8;
  return `~R$ ${formatPtBrDecimal(roundUsd(usdAmount) * safeRate)}`;
}

/**
 * Builds direct LigaFAB (BRL) and TCGplayer (USD) lookup URLs for a card.
 */
export function buildCardMarketLinks(
  card: Pick<FabCard, 'name' | 'tcgplayerUrl'>,
): CardMarketLinks {
  const encoded = encodeURIComponent(card.name);
  return {
    ligaFabUrl: `https://www.ligafab.com.br/?view=cards/card&card=${encoded}`,
    tcgplayerUrl:
      card.tcgplayerUrl ??
      `https://www.tcgplayer.com/search/flesh-and-blood-tcg/product?q=${encoded}`,
  };
}

/**
 * Calculates total deck valuation, owned value, and remaining missing cards cost in USD.
 */
export function calculateDeckValuation(
  deck: FabDeck,
  ownedByKey: Record<string, number>,
  pricesByKey: Record<string, CardPriceEntry>,
): DeckValuationSummary {
  const completion = calculateDeckCompletion(deck, ownedByKey);
  const items: DeckPricedItem[] = [];
  const unpricedKeys: string[] = [];

  let totalDeckUsd = 0;
  let ownedValueUsd = 0;
  let missingValueUsd = 0;
  let pricedUniqueCount = 0;

  for (const item of completion.items) {
    const priceEntry = pricesByKey[item.key];
    const unitUsd =
      priceEntry && Number.isFinite(priceEntry.usd) && priceEntry.usd > 0
        ? roundUsd(priceEntry.usd)
        : null;

    if (unitUsd !== null) {
      pricedUniqueCount += 1;
    } else {
      unpricedKeys.push(item.key);
    }

    const totalUsd = unitUsd !== null ? roundUsd(unitUsd * item.required) : 0;
    const itemOwnedUsd = unitUsd !== null ? roundUsd(unitUsd * item.owned) : 0;
    const missingUsd = unitUsd !== null ? roundUsd(unitUsd * item.missing) : 0;

    totalDeckUsd = roundUsd(totalDeckUsd + totalUsd);
    ownedValueUsd = roundUsd(ownedValueUsd + itemOwnedUsd);
    missingValueUsd = roundUsd(missingValueUsd + missingUsd);

    items.push({
      key: item.key,
      card: item.card,
      required: item.required,
      owned: item.owned,
      missing: item.missing,
      unitUsd,
      source: unitUsd !== null && priceEntry ? priceEntry.source : null,
      totalUsd,
      missingUsd,
    });
  }

  return {
    totalDeckUsd,
    ownedValueUsd,
    missingValueUsd,
    pricedUniqueCount,
    totalUniqueCount: completion.items.length,
    unpricedKeys,
    items,
  };
}
