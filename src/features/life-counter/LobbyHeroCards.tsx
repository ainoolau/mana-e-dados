import { Sparkles } from 'lucide-react';
import { ResilientHeroArt } from '../../components/ResilientHeroArt';
import { useBrandIdentity } from '../../hooks/useBrandIdentity';
import type { PlayerTableState } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';

interface LobbyHeroCardsProps {
  opponentLabel: string;
  playerState: PlayerTableState;
  opponentState: PlayerTableState;
  onOpenHeroes: () => void;
}

/**
 * Compact dual hero summary cards for the pre-match lobby.
 */
export function LobbyHeroCards({
  opponentLabel,
  playerState,
  opponentState,
  onOpenHeroes,
}: LobbyHeroCardsProps) {
  const brand = useBrandIdentity();
  const entries = [
    { seat: 'player', label: brand.playerSeatName, state: playerState },
    { seat: 'opponent', label: opponentLabel, state: opponentState },
  ] as const;

  return (
    <section className="space-y-2 rounded-2xl border border-cashmere/10 bg-slate/80 p-3.5 shadow-tactile">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted uppercase">
          <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          <span>Heróis</span>
        </p>
        <button
          type="button"
          onClick={() => {
            triggerHaptic(15);
            onOpenHeroes();
          }}
          className="min-h-9 rounded-full border border-gold/40 bg-obsidian/70 px-3 text-xs font-semibold text-gold transition-colors hover:bg-elevated active:scale-95 touch-manipulation"
        >
          Trocar
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {entries.map(({ seat, label, state }) => (
          <div
            key={seat}
            className="flex min-w-0 items-center gap-2.5 rounded-xl border border-cashmere/10 bg-obsidian/65 p-2"
          >
            <ResilientHeroArt
              src={state.heroImageUrl}
              fallbacks={state.heroArtFallbacks}
              alt={state.heroName || label}
              className="h-12 w-12 shrink-0 rounded-lg border border-cashmere/15 object-cover object-[50%_25%]"
              fallbackSlot={
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-cashmere/15 bg-elevated text-gold">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </div>
              }
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-semibold text-gold uppercase">{label}</p>
              <p className="truncate font-display text-xs font-semibold text-cashmere">
                {state.heroName?.trim() || 'Escolher herói'}
              </p>
              <p className="text-[11px] text-muted tabular-nums">{state.startingLife} vida</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
