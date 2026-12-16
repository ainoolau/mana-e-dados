import type { DeckCardEntry, FabCard, FabDeck, PitchValue } from '../types/fab';

export interface DeckCompletionItem {
  key: string;
  card: FabCard;
  required: number;
  owned: number;
  missing: number;
}

export interface DeckCompletionResult {
  totalRequired: number;
  totalOwned: number;
  totalMissing: number;
  completionPercent: number;
  items: DeckCompletionItem[];
  missingItems: DeckCompletionItem[];
}

const PITCH_SHOPPING_LABELS: Record<PitchValue, string> = {
  1: 'Pitch 1 - Vermelho',
  2: 'Pitch 2 - Amarelo',
  3: 'Pitch 3 - Azul',
};

/**
 * Generates a normalized collection key from card name and pitch value.
 */
export function getCardCollectionKey(card: Pick<FabCard, 'name' | 'pitch'>): string {
  return `${card.name.trim().toLowerCase()}::${card.pitch ?? 'np'}`;
}

function addEntryRequirement(
  requirements: Map<string, { card: FabCard; required: number }>,
  card: FabCard,
  quantity: number,
): void {
  const safeQty = Number.isFinite(quantity) ? Math.max(0, Math.floor(quantity)) : 0;
  if (safeQty <= 0) {
    return;
  }

  const key = getCardCollectionKey(card);
  const existing = requirements.get(key);
  if (existing) {
    existing.required += safeQty;
  } else {
    requirements.set(key, { card, required: safeQty });
  }
}

function collectSectionEntries(
  requirements: Map<string, { card: FabCard; required: number }>,
  entries: DeckCardEntry[],
): void {
  for (const entry of entries) {
    addEntryRequirement(requirements, entry.card, entry.quantity);
  }
}

/**
 * Computes deck ownership completion across hero, equipment, main deck, and sideboard.
 */
export function calculateDeckCompletion(
  deck: FabDeck,
  ownedByKey: Record<string, number>,
): DeckCompletionResult {
  const requirements = new Map<string, { card: FabCard; required: number }>();

  if (deck.hero) {
    addEntryRequirement(requirements, deck.hero, 1);
  }
  collectSectionEntries(requirements, deck.equipment ?? []);
  collectSectionEntries(requirements, deck.mainDeck ?? []);
  collectSectionEntries(requirements, deck.sideboard ?? []);

  const items: DeckCompletionItem[] = [];
  const missingItems: DeckCompletionItem[] = [];
  let totalRequired = 0;
  let totalOwned = 0;

  for (const [key, { card, required }] of requirements.entries()) {
    const rawOwned = ownedByKey[key] ?? 0;
    const safeOwned = Number.isFinite(rawOwned) ? Math.max(0, Math.floor(rawOwned)) : 0;
    const cappedOwned = Math.min(required, safeOwned);
    const missing = Math.max(0, required - cappedOwned);

    const item: DeckCompletionItem = {
      key,
      card,
      required,
      owned: cappedOwned,
      missing,
    };

    items.push(item);
    if (missing > 0) {
      missingItems.push(item);
    }

    totalRequired += required;
    totalOwned += cappedOwned;
  }

  const totalMissing = Math.max(0, totalRequired - totalOwned);
  const completionPercent =
    totalRequired === 0 ? 0 : Math.round((totalOwned / totalRequired) * 100);

  return {
    totalRequired,
    totalOwned,
    totalMissing,
    completionPercent,
    items,
    missingItems,
  };
}

/**
 * Formats missing cards into a clipboard-friendly shopping list in Portuguese.
 */
export function formatMissingShoppingList(
  deckName: string,
  missingItems: DeckCompletionItem[],
): string {
  const trimmedName = deckName.trim() || 'Meu Deck';
  if (missingItems.length === 0) {
    return `${trimmedName}: Deck completo (nenhuma carta faltando).`;
  }

  const lines = missingItems.map((item) => {
    const pitchLabel =
      item.card.pitch !== null ? ` (${PITCH_SHOPPING_LABELS[item.card.pitch]})` : '';
    return `${item.missing}x ${item.card.name}${pitchLabel}`;
  });

  return `Lista de compras — ${trimmedName}\n${lines.join('\n')}`;
}
