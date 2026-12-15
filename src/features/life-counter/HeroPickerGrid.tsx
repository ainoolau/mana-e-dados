import { Search, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CURATED_HEROES, type CuratedHero } from '../../domain/fabHeroes';
import { searchCards } from '../../services/goAgainApi';
import { useFabGameStore } from '../../stores/useFabGameStore';
import type { PlayerSeat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';

interface HeroPickerGridProps {
  onHeroApplied: () => void;
}

/**
 * Visual hero artwork selector with curated FaB heroes (Aurora featured) + live GoAgain search.
 */
export function HeroPickerGrid({ onHeroApplied }: HeroPickerGridProps) {
  const players = useFabGameStore((state) => state.players);
  const setPlayerHero = useFabGameStore((state) => state.setPlayerHero);

  const [targetSeat, setTargetSeat] = useState<PlayerSeat>('player');
  const [query, setQuery] = useState('');
  const [applyHeroHp, setApplyHeroHp] = useState(true);
  const [remoteHeroes, setRemoteHeroes] = useState<CuratedHero[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setRemoteHeroes([]);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const result = await searchCards({ name: trimmed }, controller.signal);
        const mapped: CuratedHero[] = result.cards
          .filter((card) =>
            card.types.some((type) => type.toLowerCase() === 'hero'),
          )
          .filter((card) => Boolean(card.imageUrl))
          .slice(0, 12)
          .map((card) => ({
            id: card.id,
            name: card.name,
            heroClass: card.classes.filter((c) => c !== 'Hero').slice(0, 2).join(' '),
            health: card.health ?? (card.types.includes('Young') ? 20 : 40),
            formatTag: card.types.includes('Young') ? 'Blitz' : 'CC',
            imageUrl: card.imageUrl as string,
          }));
        setRemoteHeroes(mapped);
      } catch {
        setRemoteHeroes([]);
      } finally {
        setIsSearching(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const filteredCurated = CURATED_HEROES.filter((hero) =>
    query.trim()
      ? hero.name.toLowerCase().includes(query.trim().toLowerCase()) ||
        hero.heroClass.toLowerCase().includes(query.trim().toLowerCase())
      : true,
  );

  const displayList = remoteHeroes.length > 0 ? remoteHeroes : filteredCurated;
  const activeHeroName = players[targetSeat].heroName;

  const handleSelectHero = (hero: CuratedHero) => {
    triggerHaptic(20);
    setPlayerHero(targetSeat, {
      name: hero.name,
      imageUrl: hero.imageUrl,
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
          Herói da Illy ({players.player.heroName ?? 'Nenhum'})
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
            placeholder="Buscar herói (ex.: Aurora, Enigma, Kano)..."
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

      {isSearching && (
        <p className="text-center text-xs text-muted">Buscando artes oficiais...</p>
      )}

      <div className="grid max-h-64 grid-cols-2 gap-2.5 overflow-y-auto pr-1">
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
              <img
                src={hero.imageUrl}
                alt={hero.name}
                loading="lazy"
                className="h-full w-full object-cover object-[50%_20%] transition-transform duration-300 group-hover:scale-105"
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
