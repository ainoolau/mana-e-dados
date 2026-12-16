export const STORAGE_EPOCH_KEY = 'grimorio-fab-storage-epoch';
export const CURRENT_STORAGE_EPOCH = 'v2-clean-state';

const LOCAL_FEATURE_STORAGE_KEYS = [
  'mana-e-dados-decks-v1',
  'mana-e-dados-collection-v1',
  'mana-e-dados-journal-v1',
  'mana-e-dados-fab-game-v1',
  'mana-e-dados-dice-v1',
  'grimorio-fab-prices-v1',
] as const;

const PROFILE_STORAGE_KEY = 'grimorio-fab-profile-v1';

function hasActiveSupabaseSession(storage: Storage): boolean {
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key && key.startsWith('sb-') && key.endsWith('-auth-token')) {
      const value = storage.getItem(key);
      if (value && value.trim().length > 2) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Performs a one-time reset of legacy local PWA feature caches to a clean Estado 0
 * while preserving Supabase auth sessions so cloud-synced accounts restore seamlessly.
 */
export function applyCleanStateEpochIfNeeded(storage: Storage | null = typeof localStorage !== 'undefined' ? localStorage : null): boolean {
  if (!storage) return false;
  try {
    if (storage.getItem(STORAGE_EPOCH_KEY) === CURRENT_STORAGE_EPOCH) {
      return false;
    }

    for (const key of LOCAL_FEATURE_STORAGE_KEYS) {
      storage.removeItem(key);
    }

    if (!hasActiveSupabaseSession(storage)) {
      const rawProfile = storage.getItem(PROFILE_STORAGE_KEY);
      if (rawProfile) {
        try {
          const parsed = JSON.parse(rawProfile) as { state?: { localVipUnlocked?: boolean }; version?: number };
          const keepLocalVip = parsed?.state?.localVipUnlocked === true;
          if (keepLocalVip) {
            storage.setItem(
              PROFILE_STORAGE_KEY,
              JSON.stringify({
                state: { displayName: '', localVipUnlocked: true, lastSyncedUserId: null },
                version: parsed.version ?? 0,
              }),
            );
          } else {
            storage.removeItem(PROFILE_STORAGE_KEY);
          }
        } catch {
          storage.removeItem(PROFILE_STORAGE_KEY);
        }
      }
    }

    storage.setItem(STORAGE_EPOCH_KEY, CURRENT_STORAGE_EPOCH);
    return true;
  } catch {
    return false;
  }
}

applyCleanStateEpochIfNeeded();
