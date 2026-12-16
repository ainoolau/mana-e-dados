import { BookPlus, RotateCcw, Sparkles, Swords, Trophy } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { PlayerSeat, PlayerTableState } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';

interface VictoryOverlayProps {
  isOpen: boolean;
  winnerSeat: PlayerSeat | null;
  opponentName: string;
  playerState: PlayerTableState;
  opponentState: PlayerTableState;
  turnNumber: number;
  remainingRoundTime: string;
  onAnnotateMatch: () => void;
  onNewMatch: () => void;
  onDismiss: () => void;
}

/**
 * Animated post-match celebration modal shown when a player's life reaches 0.
 */
export function VictoryOverlay({
  isOpen,
  winnerSeat,
  opponentName,
  playerState,
  opponentState,
  turnNumber,
  remainingRoundTime,
  onAnnotateMatch,
  onNewMatch,
  onDismiss,
}: VictoryOverlayProps) {
  const opponentLabel = opponentName.trim() || 'Oponente';
  const winnerState = winnerSeat === 'opponent' ? opponentState : playerState;
  const victoryTitle =
    winnerSeat === 'opponent' ? `Vitória de ${opponentLabel}!` : 'Vitória da Illy!';
  const heroSubtitle = winnerState.heroName?.trim() || 'Herói da Mesa';

  return (
    <AnimatePresence>
      {isOpen && winnerSeat !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="victory-overlay-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ y: 24, scale: 0.94, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 18, scale: 0.96, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="w-full max-w-sm rounded-3xl border border-gold/55 bg-slate p-5 text-center shadow-jewel"
          >
            <div className="relative mx-auto w-fit">
              {winnerState.heroImageUrl ? (
                <img
                  src={winnerState.heroImageUrl}
                  alt={heroSubtitle}
                  className="h-24 w-24 rounded-2xl border-2 border-gold object-cover object-[50%_20%] shadow-jewel"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-gold bg-elevated shadow-jewel">
                  <Trophy className="h-10 w-10 text-gold" aria-hidden="true" />
                </div>
              )}
              <span className="absolute -right-2 -bottom-2 flex h-8 w-8 items-center justify-center rounded-full border border-gold bg-obsidian text-gold shadow-tactile">
                <Trophy className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>

            <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-gold uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Fim de Combate</span>
            </p>
            <h2 id="victory-overlay-title" className="mt-1 font-serif text-2xl font-bold text-cashmere">
              {victoryTitle}
            </h2>
            <p className="text-xs font-medium text-rose">{heroSubtitle}</p>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-cashmere/10 bg-obsidian/65 p-3 text-center">
              <div>
                <p className="text-[10px] font-semibold text-muted uppercase">Placar</p>
                <p className="mt-0.5 font-display text-sm font-bold text-cashmere tabular-nums">
                  {playerState.life} × {opponentState.life}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-muted uppercase">Turnos</p>
                <p className="mt-0.5 font-display text-sm font-bold text-cashmere tabular-nums">
                  {turnNumber}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-muted uppercase">Rodada</p>
                <p className="mt-0.5 font-display text-sm font-bold text-gold tabular-nums">
                  {remainingRoundTime}
                </p>
              </div>
            </div>
            <p className="mt-1.5 text-[11px] text-muted">
              Illy {playerState.life} × {opponentState.life} {opponentLabel}
            </p>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(20);
                  onAnnotateMatch();
                }}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-gold/55 bg-thyme px-4 text-sm font-semibold text-cashmere shadow-jewel transition-colors hover:bg-thyme-hover active:scale-98 touch-manipulation"
              >
                <BookPlus className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>Anotar Partida no Diário</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  onNewMatch();
                }}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-cashmere/20 bg-elevated px-4 text-sm font-semibold text-cashmere shadow-tactile transition-colors hover:border-gold/45 active:scale-98 touch-manipulation"
              >
                <Swords className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>Nova Partida</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  onDismiss();
                }}
                className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-medium text-muted transition-colors hover:text-cashmere active:scale-98 touch-manipulation"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Corrigir Vida (Voltar à Mesa)</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
