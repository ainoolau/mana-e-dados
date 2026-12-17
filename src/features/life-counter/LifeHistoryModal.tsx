import { Feather, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useBrandIdentity } from '../../hooks/useBrandIdentity';
import { useFabGameStore } from '../../stores/useFabGameStore';
import { triggerHaptic } from '../../utils/haptics';
import { LifeHistoryList } from './LifeHistoryList';

interface LifeHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveToJournal: () => void;
}

/**
 * Side-by-side chronological life history sheet for verifying damage with opponent or judge.
 * Journal handoff is only displayed after the match has finished (TRP note-taking compliance).
 */
export function LifeHistoryModal({
  isOpen,
  onClose,
  onSaveToJournal,
}: LifeHistoryModalProps) {
  const players = useFabGameStore((state) => state.players);
  const opponentName = useFabGameStore((state) => state.opponentName);
  const lifeHistory = useFabGameStore((state) => state.lifeHistory);
  const matchStatus = useFabGameStore((state) => state.matchStatus);
  const clearLifeHistory = useFabGameStore((state) => state.clearLifeHistory);
  const brand = useBrandIdentity();

  const ordered = [...lifeHistory].reverse();
  const canAnnotate = matchStatus === 'finished';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="life-history-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-obsidian/80 p-3 backdrop-blur-xs sm:items-center"
        >
          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[84dvh] w-full max-w-md flex-col rounded-3xl border border-gold/35 bg-slate p-5 shadow-jewel"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2
                  id="life-history-title"
                  className="font-serif text-xl font-bold text-cashmere"
                >
                  Histórico de Vida
                </h2>
                <p className="text-xs text-muted">
                  Registro cronológico para conferir dano na mesa
                </p>
              </div>
              <button
                type="button"
                aria-label="Fechar histórico"
                onClick={onClose}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cashmere/10 bg-elevated text-muted hover:text-cashmere touch-manipulation"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-cashmere/10 bg-obsidian/60 p-3">
              <div className="flex items-center gap-2.5">
                {players.player.heroImageUrl && (
                  <img
                    src={players.player.heroImageUrl}
                    alt={players.player.heroName ?? brand.playerSeatName}
                    className="h-10 w-10 rounded-xl border border-gold/35 object-cover object-top"
                  />
                )}
                <div className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-gold">
                    {brand.playerSeatName}
                  </span>
                  <span className="block truncate text-xs text-muted">
                    {players.player.heroName ?? 'Herói'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {players.opponent.heroImageUrl && (
                  <img
                    src={players.opponent.heroImageUrl}
                    alt={players.opponent.heroName ?? 'Oponente'}
                    className="h-10 w-10 rounded-xl border border-rose/35 object-cover object-top"
                  />
                )}
                <div className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-rose">
                    {opponentName.trim() || 'Oponente'}
                  </span>
                  <span className="block truncate text-xs text-muted">
                    {players.opponent.heroName ?? 'Herói'}
                  </span>
                </div>
              </div>
            </div>

            <LifeHistoryList
              entries={ordered}
              playerStartingLife={players.player.startingLife}
              opponentStartingLife={players.opponent.startingLife}
            />

            {(lifeHistory.length > 0 || canAnnotate) && (
              <div className="mt-4 flex items-center gap-2">
                {lifeHistory.length > 0 && (
                  <button
                    type="button"
                    aria-label="Limpar histórico de vida"
                    onClick={() => {
                      triggerHaptic(15);
                      clearLifeHistory();
                    }}
                    className={`flex min-h-12 items-center justify-center gap-2 rounded-xl border border-cashmere/15 bg-elevated px-3.5 text-xs font-semibold text-muted hover:text-pitch-red active:scale-95 touch-manipulation ${
                      canAnnotate ? 'min-w-12' : 'flex-1'
                    }`}
                  >
                    <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
                    {!canAnnotate && <span>Limpar Histórico</span>}
                  </button>
                )}

                {canAnnotate && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(15);
                      onSaveToJournal();
                    }}
                    className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-gold/35 bg-thyme px-4 text-sm font-semibold text-cashmere transition-colors hover:bg-thyme-hover active:scale-95 touch-manipulation"
                  >
                    <Feather className="h-4 w-4 text-gold" aria-hidden="true" />
                    <span>Anotar e Salvar no Diário</span>
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
