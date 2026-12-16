import { calculateDeckCompletion } from '../domain/collectionMath';
import { usePriceStore } from '../stores/usePriceStore';
import type { FabDeck } from '../types/fab';

export interface FetchDeckPricesResult {
  ok: boolean;
  configured: boolean;
  updatedCount: number;
  message: string;
}

interface CardPricesApiResponse {
  ok?: boolean;
  configured?: boolean;
  prices?: Record<string, number>;
  updatedAt?: string;
  message?: string;
  error?: string;
}

/**
 * Fetches TCGplayer USD market prices for unique cards in a deck via the serverless /api/card-prices proxy.
 */
export async function fetchDeckCardPrices(deck: FabDeck): Promise<FetchDeckPricesResult> {
  const completion = calculateDeckCompletion(deck, {});
  if (completion.items.length === 0) {
    return {
      ok: false,
      configured: true,
      updatedCount: 0,
      message: 'Adicione cartas ao deck antes de consultar preços.',
    };
  }

  const cards = completion.items.slice(0, 100).map((item) => ({
    key: item.key,
    name: item.card.name,
    pitch: item.card.pitch,
  }));

  try {
    const response = await fetch('/api/card-prices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ cards }),
    });

    const payload = (await response.json()) as CardPricesApiResponse;
    if (!response.ok || !payload.ok) {
      return {
        ok: false,
        configured: payload.configured ?? false,
        updatedCount: 0,
        message: payload.error ?? 'Não foi possível consultar preços agora.',
      };
    }

    const updatedCount = payload.prices
      ? usePriceStore.getState().mergeApiPrices(payload.prices, payload.updatedAt)
      : 0;

    if (payload.configured === false) {
      return {
        ok: true,
        configured: false,
        updatedCount,
        message:
          payload.message ??
          'Preços automáticos indisponíveis no servidor. Você pode editar os valores em US$ abaixo.',
      };
    }

    return {
      ok: true,
      configured: true,
      updatedCount,
      message:
        updatedCount > 0
          ? `${updatedCount} preço(s) TCGplayer atualizados (cache 24h).`
          : 'Nenhum preço novo encontrado agora. Você pode ajustar qualquer carta manualmente.',
    };
  } catch {
    return {
      ok: false,
      configured: false,
      updatedCount: 0,
      message: 'Sem conexão com o servidor de preços. Seus valores salvos continuam offline.',
    };
  }
}
