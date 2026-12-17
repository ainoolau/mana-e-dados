import { useEffect, useState } from 'react';
import { CURATED_HEROES, mapFabCardToHero, type CuratedHero } from '../../domain/fabHeroes';
import { fetchAllHeroes } from '../../services/goAgainApi';

/**
 * Loads the complete offline-cached Flesh and Blood hero roster from GoAgain API,
 * falling back immediately to the curated offline catalog.
 */
export function useHeroCatalog() {
  const [heroes, setHeroes] = useState<CuratedHero[]>(() => [...CURATED_HEROES]);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setIsSyncing(true);

    fetchAllHeroes(controller.signal)
      .then(({ heroes: fetched }) => {
        if (fetched.length > 0) {
          setHeroes(fetched.map(mapFabCardToHero).filter((hero) => hero.imageUrl.length > 0));
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsSyncing(false);
        }
      });

    return () => controller.abort();
  }, []);

  return { heroes, isSyncing };
}
