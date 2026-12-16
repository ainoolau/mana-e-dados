import { Dices, Palette, Swords, UserRound } from 'lucide-react';
import { useBrandIdentity } from '../../hooks/useBrandIdentity';
import { useAuthStore } from '../../stores/useAuthStore';
import { useFabGameStore } from '../../stores/useFabGameStore';
import { useJournalStore } from '../../stores/useJournalStore';
import type { FabFormat, PlayerSeat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { LobbyHeroCards } from './LobbyHeroCards';
import { LobbyModeSelector } from './LobbyModeSelector';

interface MatchStartScreenProps {
  onOpenThemes: () => void;
  onOpenHeroes: (seat: PlayerSeat) => void;
  onOpenFirstPlayer: () => void;
  onFormatSelected: (format: FabFormat, customLife?: number) => void;
  onStartMatch: () => void;
}

/**
 * Pre-match lobby ("Configurar Combate") displayed before the round timer starts.
 */
export function MatchStartScreen({
  onOpenThemes,
  onOpenHeroes,
  onOpenFirstPlayer,
  onFormatSelected,
  onStartMatch,
}: MatchStartScreenProps) {
  const format = useFabGameStore((state) => state.format);
  const customStartingLife = useFabGameStore((state) => state.customStartingLife);
  const opponentName = useFabGameStore((state) => state.opponentName);
  const players = useFabGameStore((state) => state.players);
  const activeSeat = useFabGameStore((state) => state.activeSeat);
  const setOpponentName = useFabGameStore((state) => state.setOpponentName);
  const setStartingSeat = useFabGameStore((state) => state.setStartingSeat);
  const opponents = useJournalStore((state) => state.opponents);
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);
  const brand = useBrandIdentity();
  const opponentLabel = opponentName.trim() || 'Oponente';

  return (
    <div className="flex h-full w-full flex-col overflow-x-hidden overflow-y-auto bg-obsidian px-4 pt-4 pb-5">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3.5">
        <header className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-gold uppercase">
              Configurar Combate
            </p>
            <h1 className="font-serif text-2xl font-bold text-cashmere">Preparar Mesa</h1>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(15);
                setAuthModalOpen(true);
              }}
              aria-label="Abrir conta e perfil"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cashmere/15 bg-slate/85 text-cashmere shadow-tactile transition-colors hover:border-gold/45 hover:text-gold active:scale-95 touch-manipulation"
            >
              <UserRound className="h-4 w-4 text-gold" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(15);
                onOpenThemes();
              }}
              aria-label="Escolher paleta de cores"
              className="flex min-h-11 items-center gap-1.5 rounded-full border border-cashmere/15 bg-slate/85 px-3.5 text-xs font-semibold text-cashmere shadow-tactile transition-colors hover:border-gold/45 hover:text-gold active:scale-95 touch-manipulation"
            >
              <Palette className="h-4 w-4 text-rose" aria-hidden="true" />
              <span>Cores</span>
            </button>
          </div>
        </header>

        <LobbyModeSelector
          format={format}
          customStartingLife={customStartingLife}
          onFormatSelected={onFormatSelected}
        />

        <section className="space-y-2 rounded-2xl border border-cashmere/10 bg-slate/80 p-3.5 shadow-tactile">
          <label
            htmlFor="lobby-opponent-name"
            className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted uppercase"
          >
            <UserRound className="h-3.5 w-3.5 text-rose" aria-hidden="true" />
            <span>Oponente</span>
          </label>
          <input
            id="lobby-opponent-name"
            type="text"
            value={opponentName}
            onChange={(event) => setOpponentName(event.target.value)}
            placeholder="Nome do oponente (opcional)"
            className="min-h-11 w-full rounded-xl border border-cashmere/15 bg-obsidian/70 px-3 text-sm text-cashmere placeholder:text-muted"
          />
          {opponents.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {opponents.slice(0, 6).map((person) => (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(15);
                    setOpponentName(person.name);
                  }}
                  className={`min-h-8 rounded-full border px-3 py-1 text-xs font-medium transition-colors touch-manipulation ${
                    opponentName.trim().toLowerCase() === person.name.trim().toLowerCase()
                      ? 'border-gold bg-elevated text-gold'
                      : 'border-cashmere/15 bg-obsidian/60 text-cashmere/85'
                  }`}
                >
                  {person.name}
                </button>
              ))}
            </div>
          )}
        </section>

        <LobbyHeroCards
          opponentLabel={opponentLabel}
          playerState={players.player}
          opponentState={players.opponent}
          onSelectHeroForSeat={onOpenHeroes}
        />

        <section className="space-y-2 rounded-2xl border border-cashmere/10 bg-slate/80 p-3.5 shadow-tactile">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">
            Quem começa o Turno 1?
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { seat: 'player', label: brand.playerSeatName },
                { seat: 'opponent', label: opponentLabel },
              ] as const
            ).map(({ seat, label }) => (
              <button
                key={seat}
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  setStartingSeat(seat);
                }}
                aria-pressed={activeSeat === seat}
                className={`min-h-12 truncate rounded-xl border px-2.5 text-xs font-semibold transition-colors active:scale-95 touch-manipulation ${
                  activeSeat === seat
                    ? 'border-gold bg-elevated text-gold shadow-tactile'
                    : 'border-cashmere/15 bg-obsidian/60 text-cashmere'
                }`}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                triggerHaptic(15);
                onOpenFirstPlayer();
              }}
              className="flex min-h-12 items-center justify-center gap-1.5 rounded-xl border border-rose/40 bg-obsidian/70 px-2.5 text-xs font-semibold text-rose transition-colors hover:border-gold/50 hover:text-gold active:scale-95 touch-manipulation"
            >
              <Dices className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Sortear</span>
            </button>
          </div>
        </section>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(25);
            onStartMatch();
          }}
          className="mt-auto flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl border border-gold/60 bg-thyme px-5 font-display text-sm font-bold tracking-wide text-cashmere uppercase shadow-jewel transition-colors hover:bg-thyme-hover active:scale-98 touch-manipulation"
        >
          <Swords className="h-4 w-4 text-gold" aria-hidden="true" />
          <span>Iniciar Combate</span>
        </button>
      </div>
    </div>
  );
}
