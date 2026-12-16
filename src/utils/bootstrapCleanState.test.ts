import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyCleanStateEpochIfNeeded,
  CURRENT_STORAGE_EPOCH,
  STORAGE_EPOCH_KEY,
} from './bootstrapCleanState';

describe('applyCleanStateEpochIfNeeded', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('clears legacy local PWA data once while preserving Supabase session tokens', () => {
    localStorage.setItem('mana-e-dados-decks-v1', JSON.stringify({ state: { decks: [{ id: '1' }] } }));
    localStorage.setItem('mana-e-dados-collection-v1', JSON.stringify({ state: { items: { a: 1 } } }));
    localStorage.setItem('mana-e-dados-journal-v1', JSON.stringify({ state: { opponents: [{ id: 'o1' }] } }));
    localStorage.setItem('grimorio-fab-prices-v1', JSON.stringify({ state: { prices: {} } }));
    localStorage.setItem('sb-tndclyzmlrhaiquysrok-auth-token', '{"access_token":"keep-me"}');

    const didReset = applyCleanStateEpochIfNeeded(localStorage);

    expect(didReset).toBe(true);
    expect(localStorage.getItem(STORAGE_EPOCH_KEY)).toBe(CURRENT_STORAGE_EPOCH);
    expect(localStorage.getItem('mana-e-dados-decks-v1')).toBeNull();
    expect(localStorage.getItem('mana-e-dados-collection-v1')).toBeNull();
    expect(localStorage.getItem('mana-e-dados-journal-v1')).toBeNull();
    expect(localStorage.getItem('grimorio-fab-prices-v1')).toBeNull();
    expect(localStorage.getItem('sb-tndclyzmlrhaiquysrok-auth-token')).toBe(
      '{"access_token":"keep-me"}',
    );

    // Second run is a no-op so newly created decks are never wiped
    localStorage.setItem('mana-e-dados-decks-v1', JSON.stringify({ state: { decks: [{ id: '2' }] } }));
    expect(applyCleanStateEpochIfNeeded(localStorage)).toBe(false);
    expect(localStorage.getItem('mana-e-dados-decks-v1')).not.toBeNull();
  });
});
