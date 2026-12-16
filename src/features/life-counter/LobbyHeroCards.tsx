import { Pencil, Sparkles } from 'lucide-react';
import { ResilientHeroArt } from '../../components/ResilientHeroArt';
import { useBrandIdentity } from '../../hooks/useBrandIdentity';
import type { PlayerSeat, PlayerTableState } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';

interface LobbyHeroCardsProps {
  opponentLabel: string;
  playerState: PlayerTableState;
  opponentState: PlayerTableState;
  onSelectHeroForSeat: (seat: PlayerSeat) => void;
}

/**
 * Interactive dual full-art hero cards for the pre-match lobby: tap left for player, right for opponent.
 */
export function LobbyHeroCards({
  opponentLabel,
  playerState,
  opponentState,
  onSelectHeroForSeat,
}: LobbyHeroCardsProps) {
  const brand = useBrandIdentity();
  const entries = [
    { seat: 'player' as const, label: brand.playerSeatName, state: playerState, accent: 'text-gold' },
    { seat: 'opponent' as const, label: opponentLabel, state: opponentState, accent: 'text-rose' },
  ];

  return (
    <section className="space-y-2 rounded-2xl border border-cashmere/10 bg-slate/80 p-3.5 shadow-tactile">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted uppercase">
          <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          <span>Heróis</span>
        </p>
        <span className="text-[11px] text-muted">Toque para trocar</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {entries.map(({ seat, label, state, accent }) => (
          <button
            key={seat}
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onSelectHeroForSeat(seat);
            }}
            aria-label={`Trocar herói de ${label}`}
            className="group relative flex min-h-26 min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-cashmere/15 bg-obsidian/80 p-2.5 text-left transition-all hover:border-gold/55 active:scale-95 touch-manipulation"
          >
            <ResilientHeroArt
              src={state.heroImageUrl}
              fallbacks={state.heroArtFallbacks}
              alt=""
              ariaHidden
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_25%] opacity-55 transition-transform duration-300 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/55 to-obsidian/45"
            />

            <div className="relative z-10 flex items-center justify-between gap-1">
              <span className={`truncate text-[10px] font-bold tracking-wide uppercase ${accent}`}>
                {label}
              </span>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-cashmere/20 bg-obsidian/75 text-cashmere/80 transition-colors group-hover:border-gold/50 group-hover:text-gold">
                <Pencil className="h-3 w-3" aria-hidden="true" />
              </span>
            </div>

            <div className="relative z-10 mt-3 min-w-0">
              <p className="truncate font-display text-xs font-bold text-cashmere">
                {state.heroName?.trim() || 'Escolher herói'}
              </p>
              <p className="text-[11px] font-medium text-gold/90 tabular-nums">
                {state.startingLife} vida
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
