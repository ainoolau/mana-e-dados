import { Feather, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useFabGameStore } from '../../stores/useFabGameStore';
import { triggerHaptic } from '../../utils/haptics';
import { formatLifeDelta } from './lifeCounterHelpers';

interface LifeHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveToJournal: () => void;
}

/**
 * Side-by-side chronological life history sheet with direct handoff to Illy's matchup journal.
 */
export function LifeHistoryModal({
  isOpen,
  onClose,
  onSaveToJournal,
}: LifeHistoryModalProps) {
  const players = useFabGameStore((state) => state.players);
  const opponentName = useFabGameStore((state) => state.opponentName);
  const lifeHistory = useFabGameStore((state) => state.lifeHistory);
  const clearLifeHistory = useFabGameStore((state) => state.clearLifeHistory);

  const ordered = [...lifeHistory].reverse();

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
            className="flex max-h-[82dvh] w-full max-w-md flex-col rounded-3xl border border-gold/35 bg-slate p-5 shadow-jewel"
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
                  Registro da partida para conferir dano entre turnos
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
                    alt={players.player.heroName ?? 'Illy'}
                    className="h-10 w-10 rounded-xl border border-gold/35 object-cover object-top"
                  />
                )}
                <div className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-gold">Illy</span>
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

            <div className="mt-3 flex-1 overflow-y-auto rounded-2xl border border-cashmere/10 bg-obsidian/45 p-3">
              <div className="grid grid-cols-2 border-b border-cashmere/10 pb-2 text-center font-display text-sm font-semibold text-muted tabular-nums">
                <span>Inicial: {players.player.startingLife}</span>
                <span>Inicial: {players.opponent.startingLife}</span>
              </div>

              {ordered.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted">
                  As alterações de vida aparecerão aqui automaticamente.
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {ordered.map((entry) => {
                    const deltaLabel = formatLifeDelta(entry.delta);
                    const deltaColor =
                      entry.delta > 0 ? 'text-heal-teal' : 'text-pitch-red';
                    return (
                      <li
                        key={entry.id}
                        className="grid grid-cols-2 items-center rounded-xl bg-slate/65 px-3 py-2 text-center font-display text-sm tabular-nums"
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          <span className="font-bold text-cashmere">{entry.playerLife}</span>
                          {entry.seat === 'player' && deltaLabel && (
                            <span className={`text-xs font-semibold ${deltaColor}`}>
                              ({deltaLabel})
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-center gap-1.5">
                          <span className="font-bold text-cashmere">
                            {entry.opponentLife}
                          </span>
                          {entry.seat === 'opponent' && deltaLabel && (
                            <span className={`text-xs font-semibold ${deltaColor}`}>
                              ({deltaLabel})
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="mt-4 flex items-center gap-2">
              {lifeHistory.length > 0 && (
                <button
                  type="button"
                  aria-label="Limpar histórico de vida"
                  onClick={() => {
                    triggerHaptic(15);
                    clearLifeHistory();
                  }}
                  className="flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-cashmere/15 bg-elevated text-muted hover:text-pitch-red active:scale-95 touch-manipulation"
                >
                  <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
                </button>
              )}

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
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
