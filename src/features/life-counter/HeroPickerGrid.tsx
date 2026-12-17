import { Check, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ResilientHeroArt } from '../../components/ResilientHeroArt';
import { getHeroFormatTag, type CuratedHero } from '../../domain/fabHeroes';
import { useBrandIdentity } from '../../hooks/useBrandIdentity';
import { useFabGameStore } from '../../stores/useFabGameStore';
import type { PlayerSeat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';

interface HeroPickerGridProps {
  initialSeat?: PlayerSeat;
  heroes: readonly CuratedHero[];
  isSyncing?: boolean;
  onClose: () => void;
}

/**
 * Compact 3-column hero picker showing only the two players, search bar, and format-filtered hero grid.
 */
export function HeroPickerGrid({
  initialSeat = 'player',
  heroes,
  isSyncing = false,
  onClose,
}: HeroPickerGridProps) {
  const format = useFabGameStore((state) => state.format);
  const players = useFabGameStore((state) => state.players);
  const opponentName = useFabGameStore((state) => state.opponentName);
  const setPlayerHero = useFabGameStore((state) => state.setPlayerHero);
  const brand = useBrandIdentity();

  const [targetSeat, setTargetSeat] = useState<PlayerSeat>(initialSeat);
  const [query, setQuery] = useState('');

  const targetAge = getHeroFormatTag(format);
  const opponentLabel = opponentName.trim() || 'Oponente';

  const displayList = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return heroes.filter((hero) => {
      if (hero.formatTag !== targetAge) return false;
      if (!normalized) return true;
      return (
        hero.name.toLowerCase().includes(normalized) ||
        hero.heroClass.toLowerCase().includes(normalized)
      );
    });
  }, [heroes, query, targetAge]);

  const activeHeroName = players[targetSeat].heroName;

  const handleSelectHero = (hero: CuratedHero) => {
    triggerHaptic(20);
    setPlayerHero(targetSeat, {
      name: hero.name,
      imageUrl: hero.imageUrl,
      artFallbacks: hero.fallbackUrls ? [...hero.fallbackUrls] : undefined,
      health: hero.health,
    });
  };

  const seatCards = [
    {
      seat: 'player' as const,
      label: brand.playerSeatName,
      state: players.player,
      activeBorder: 'border-gold shadow-jewel ring-1 ring-gold/40',
      labelTone: 'text-gold',
    },
    {
      seat: 'opponent' as const,
      label: opponentLabel,
      state: players.opponent,
      activeBorder: 'border-rose shadow-jewel ring-1 ring-rose/40',
      labelTone: 'text-rose',
    },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <div className="grid shrink-0 grid-cols-2 gap-2">
        {seatCards.map(({ seat, label, state, activeBorder, labelTone }) => {
          const isSelectedSeat = targetSeat === seat;
          return (
            <button
              key={seat}
              type="button"
              onClick={() => {
                triggerHaptic(15);
                setTargetSeat(seat);
              }}
              aria-pressed={isSelectedSeat}
              className={`relative flex h-20 min-w-0 flex-col justify-between overflow-hidden rounded-2xl border-2 p-2.5 text-left transition-all active:scale-98 touch-manipulation ${
                isSelectedSeat
                  ? activeBorder
                  : 'border-cashmere/15 bg-obsidian/70 opacity-75 hover:opacity-100'
              }`}
            >
              <ResilientHeroArt
                src={state.heroImageUrl}
                fallbacks={state.heroArtFallbacks}
                alt=""
                ariaHidden
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_22%] opacity-60"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/55 to-obsidian/35"
              />
              <div className="relative z-10 flex items-center justify-between gap-1">
                <span className={`truncate text-[10px] font-bold tracking-wide uppercase ${labelTone}`}>
                  {label}
                </span>
                <span className="shrink-0 rounded-full bg-obsidian/80 px-1.5 py-0.5 font-display text-[10px] font-bold text-gold tabular-nums">
                  {state.startingLife} HP
                </span>
              </div>
              <span className="relative z-10 truncate font-display text-xs font-bold text-cashmere">
                {state.heroName?.trim() || 'Escolher herói'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              isSyncing
                ? `Atualizando heróis ${targetAge}...`
                : `Buscar herói ${targetAge} (${displayList.length})...`
            }
            aria-label={`Buscar herói ${targetAge}`}
            className="min-h-11 w-full rounded-xl border border-cashmere/15 bg-obsidian/75 pr-3 pl-9 text-sm text-cashmere placeholder:text-muted"
          />
        </div>
        <button
          type="button"
          onClick={() => { triggerHaptic(15); onClose(); }}
          aria-label="Concluir seleção de heróis"
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-gold/50 bg-thyme px-3.5 text-xs font-semibold text-cashmere shadow-tactile transition-colors hover:bg-thyme-hover active:scale-95 touch-manipulation"
        >
          <Check className="h-4 w-4 text-gold" aria-hidden="true" />
          <span>Pronto</span>
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-0.5">
        {displayList.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">
            Nenhum herói {targetAge} encontrado para "{query.trim()}".
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2 pb-2">
            {displayList.map((hero) => {
              const isSelected = activeHeroName === hero.name;
              return (
                <button
                  key={hero.id}
                  type="button"
                  onClick={() => handleSelectHero(hero)}
                  aria-pressed={isSelected}
                  className={`group relative aspect-[4/3] overflow-hidden rounded-xl border text-left transition-transform active:scale-95 touch-manipulation ${
                    isSelected
                      ? 'border-2 border-gold shadow-jewel ring-1 ring-gold/40'
                      : 'border-cashmere/15'
                  }`}
                >
                  <ResilientHeroArt
                    src={hero.imageUrl}
                    fallbacks={hero.fallbackUrls}
                    alt={hero.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-[50%_20%] transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/30 to-transparent" />
                  <span className="absolute top-1 right-1 rounded-full bg-obsidian/80 px-1.5 py-0.5 font-display text-[10px] font-bold text-gold tabular-nums">
                    {hero.health}
                  </span>
                  <span className="absolute inset-x-1.5 bottom-1 truncate text-[11px] font-semibold leading-tight text-cashmere">
                    {hero.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
