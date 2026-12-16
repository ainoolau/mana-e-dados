import { Search, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ResilientHeroArt } from '../../components/ResilientHeroArt';
import { CURATED_HEROES, mapFabCardToHero, type CuratedHero } from '../../domain/fabHeroes';
import { useBrandIdentity } from '../../hooks/useBrandIdentity';
import { fetchAllHeroes } from '../../services/goAgainApi';
import { useFabGameStore } from '../../stores/useFabGameStore';
import type { PlayerSeat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';

interface HeroPickerGridProps {
  initialSeat?: PlayerSeat;
  onHeroApplied: () => void;
}

type FormatFilter = 'all' | 'CC' | 'Blitz';

/**
 * Auto-updating visual hero selector loading every released Flesh and Blood hero from GoAgain API.
 */
export function HeroPickerGrid({ initialSeat = 'player', onHeroApplied }: HeroPickerGridProps) {
  const players = useFabGameStore((state) => state.players);
  const setPlayerHero = useFabGameStore((state) => state.setPlayerHero);
  const brand = useBrandIdentity();

  const [targetSeat, setTargetSeat] = useState<PlayerSeat>(initialSeat);
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<FormatFilter>('all');
  const [applyHeroHp, setApplyHeroHp] = useState(true);
  const [allHeroes, setAllHeroes] = useState<CuratedHero[]>(() => [...CURATED_HEROES]);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setIsSyncing(true);

    fetchAllHeroes(controller.signal)
      .then(({ heroes }) => {
        if (heroes.length > 0) {
          setAllHeroes(heroes.map(mapFabCardToHero).filter((h) => h.imageUrl.length > 0));
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!controller.signal.aborted) setIsSyncing(false);
      });

    return () => controller.abort();
  }, []);

  const displayList = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return allHeroes.filter((hero) => {
      if (formatFilter !== 'all' && hero.formatTag !== formatFilter) return false;
      if (!normalized) return true;
      return (
        hero.name.toLowerCase().includes(normalized) ||
        hero.heroClass.toLowerCase().includes(normalized)
      );
    });
  }, [allHeroes, query, formatFilter]);

  const activeHeroName = players[targetSeat].heroName;

  const handleSelectHero = (hero: CuratedHero) => {
    triggerHaptic(20);
    setPlayerHero(targetSeat, {
      name: hero.name,
      imageUrl: hero.imageUrl,
      artFallbacks: hero.fallbackUrls ? [...hero.fallbackUrls] : undefined,
      health: hero.health,
      applyHealth: applyHeroHp,
    });
    onHeroApplied();
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(15);
            setTargetSeat('player');
          }}
          className={`min-h-11 rounded-xl border px-3 text-xs font-semibold transition-colors touch-manipulation ${
            targetSeat === 'player'
              ? 'border-gold bg-elevated text-gold'
              : 'border-cashmere/10 bg-obsidian/50 text-muted'
          }`}
        >
          {brand.playerSeatName} ({players.player.heroName ?? 'Nenhum'})
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(15);
            setTargetSeat('opponent');
          }}
          className={`min-h-11 rounded-xl border px-3 text-xs font-semibold transition-colors touch-manipulation ${
            targetSeat === 'opponent'
              ? 'border-rose bg-elevated text-rose'
              : 'border-cashmere/10 bg-obsidian/50 text-muted'
          }`}
        >
          Oponente ({players.opponent.heroName ?? 'Nenhum'})
        </button>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Buscar entre ${allHeroes.length} heróis...`}
            className="min-h-11 w-full rounded-xl border border-cashmere/15 bg-obsidian/70 pr-3 pl-9 text-sm text-cashmere placeholder:text-muted"
          />
        </div>

        <button
          type="button"
          onClick={() => setApplyHeroHp((prev) => !prev)}
          aria-pressed={applyHeroHp}
          className={`min-h-11 shrink-0 rounded-xl border px-2.5 text-xs font-semibold transition-colors touch-manipulation ${
            applyHeroHp
              ? 'border-gold/45 bg-elevated text-gold'
              : 'border-cashmere/10 bg-obsidian/50 text-muted'
          }`}
        >
          Aplicar Vida
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          {(['all', 'Blitz', 'CC'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFormatFilter(item)}
              className={`rounded-full border px-2.5 py-1 font-medium transition-colors touch-manipulation ${
                formatFilter === item
                  ? 'border-gold/50 bg-elevated text-gold'
                  : 'border-cashmere/10 bg-obsidian/50 text-muted'
              }`}
            >
              {item === 'all' ? 'Todos' : item}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-muted tabular-nums">
          {isSyncing ? 'Atualizando heróis...' : `${displayList.length} heróis`}
        </span>
      </div>

      <div className="grid max-h-60 grid-cols-2 gap-2.5 overflow-y-auto pr-1">
        {displayList.map((hero) => {
          const isSelected = activeHeroName === hero.name;
          return (
            <button
              key={hero.id}
              type="button"
              onClick={() => handleSelectHero(hero)}
              className={`group relative h-28 overflow-hidden rounded-2xl border text-left transition-transform active:scale-95 touch-manipulation ${
                isSelected ? 'border-gold shadow-jewel' : 'border-cashmere/15'
              }`}
            >
              <ResilientHeroArt
                src={hero.imageUrl}
                fallbacks={hero.fallbackUrls}
                alt={hero.name}
                loading="lazy"
                className="h-full w-full object-cover object-[50%_25%] transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/45 to-transparent" />
              <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-obsidian/80 px-2 py-0.5 text-[10px] font-bold text-gold tabular-nums">
                {hero.isFeatured && <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />}
                <span>{hero.health} HP</span>
              </div>
              <div className="absolute inset-x-2.5 bottom-2">
                <span className="block truncate text-xs font-semibold text-cashmere">
                  {hero.name}
                </span>
                <span className="block truncate text-[10px] text-rose">
                  {hero.heroClass || hero.formatTag}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
