import { BookPlus, Handshake, RefreshCw, RotateCcw, Sparkles, Swords, Trophy } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getMatchFinishReasonLabel } from '../../domain/turnRules';
import { useBrandIdentity } from '../../hooks/useBrandIdentity';
import type { MatchFinishReason, PlayerSeat, PlayerTableState } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';

interface VictoryOverlayProps {
  isOpen: boolean;
  winnerSeat: PlayerSeat | null;
  finishReason: MatchFinishReason | null;
  opponentName: string;
  playerState: PlayerTableState;
  opponentState: PlayerTableState;
  turnNumber: number;
  remainingRoundTime: string;
  onAnnotateMatch: () => void;
  onRematch: () => void;
  onNewMatch: () => void;
  onDismiss: () => void;
}

function HeroPortrait({ hero, fallbackAlt, sizeClass, FallbackIcon }: {
  hero: PlayerTableState;
  fallbackAlt: string;
  sizeClass: string;
  FallbackIcon: typeof Trophy;
}) {
  return hero.heroImageUrl ? (
    <img
      src={hero.heroImageUrl}
      alt={hero.heroName?.trim() || fallbackAlt}
      className={`${sizeClass} rounded-2xl border-2 border-gold/70 object-cover object-[50%_20%] shadow-jewel`}
    />
  ) : (
    <div className={`${sizeClass} flex items-center justify-center rounded-2xl border-2 border-gold/70 bg-elevated shadow-jewel`}>
      <FallbackIcon className="h-9 w-9 text-gold" aria-hidden="true" />
    </div>
  );
}

/**
 * Animated post-match celebration/summary modal for victories and draws.
 */
export function VictoryOverlay({
  isOpen,
  winnerSeat,
  finishReason,
  opponentName,
  playerState,
  opponentState,
  turnNumber,
  remainingRoundTime,
  onAnnotateMatch,
  onRematch,
  onNewMatch,
  onDismiss,
}: VictoryOverlayProps) {
  const brand = useBrandIdentity();
  const opponentLabel = opponentName.trim() || 'Oponente';
  const isDraw = winnerSeat === null;
  const winnerState = winnerSeat === 'opponent' ? opponentState : playerState;
  const title = isDraw
    ? 'Empate!'
    : winnerSeat === 'opponent'
      ? `Vitória de ${opponentLabel}!`
      : brand.playerSeatName === 'Você'
        ? 'Você venceu!'
        : `Vitória de ${brand.playerSeatName}!`;
  const reasonSubtitle =
    getMatchFinishReasonLabel(finishReason) ?? (isDraw ? 'Empate acordado' : 'Vida zerada');
  const stats = [
    { label: 'Placar', value: `${playerState.life} × ${opponentState.life}`, tone: 'text-cashmere' },
    { label: 'Turnos', value: String(turnNumber), tone: 'text-cashmere' },
    { label: 'Rodada', value: remainingRoundTime, tone: 'text-gold' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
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
            <div className={`relative mx-auto flex w-fit items-center justify-center ${isDraw ? 'gap-2' : ''}`}>
              {isDraw ? (
                <>
                  <HeroPortrait hero={playerState} fallbackAlt={brand.playerSeatName} sizeClass="h-20 w-20" FallbackIcon={Swords} />
                  <HeroPortrait hero={opponentState} fallbackAlt={opponentLabel} sizeClass="h-20 w-20" FallbackIcon={Swords} />
                </>
              ) : (
                <HeroPortrait hero={winnerState} fallbackAlt="Herói da Mesa" sizeClass="h-24 w-24" FallbackIcon={Trophy} />
              )}
              <span
                className={`absolute -bottom-2 flex h-8 w-8 items-center justify-center rounded-full border border-gold bg-obsidian text-gold shadow-tactile ${
                  isDraw ? 'left-1/2 -translate-x-1/2' : '-right-2'
                }`}
              >
                {isDraw ? <Handshake className="h-4 w-4" aria-hidden="true" /> : <Trophy className="h-4 w-4" aria-hidden="true" />}
              </span>
            </div>

            <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-gold uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Fim de Combate</span>
            </p>
            <h2 id="victory-overlay-title" className="mt-1 font-serif text-2xl font-bold text-cashmere">
              {title}
            </h2>
            <p className="text-xs font-medium text-rose">{reasonSubtitle}</p>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-cashmere/10 bg-obsidian/65 p-3 text-center">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-[10px] font-semibold text-muted uppercase">{stat.label}</p>
                  <p className={`mt-0.5 font-display text-sm font-bold tabular-nums ${stat.tone}`}>{stat.value}</p>
                </div>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-muted">
              {brand.playerSeatName} {playerState.life} × {opponentState.life} {opponentLabel}
            </p>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => { triggerHaptic(20); onAnnotateMatch(); }}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-gold/55 bg-thyme px-4 text-sm font-semibold text-cashmere shadow-jewel transition-colors hover:bg-thyme-hover active:scale-98 touch-manipulation"
              >
                <BookPlus className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>Anotar Partida no Diário</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { triggerHaptic(20); onRematch(); }}
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-gold/35 bg-elevated px-3 text-xs font-semibold text-cashmere shadow-tactile transition-colors hover:border-gold/60 active:scale-98 touch-manipulation"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>Revanche</span>
                </button>
                <button
                  type="button"
                  onClick={() => { triggerHaptic(15); onNewMatch(); }}
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-cashmere/20 bg-obsidian/70 px-3 text-xs font-semibold text-cashmere shadow-tactile transition-colors hover:border-gold/45 active:scale-98 touch-manipulation"
                >
                  <Swords className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>Nova Partida</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => { triggerHaptic(15); onDismiss(); }}
                className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-medium text-muted transition-colors hover:text-cashmere active:scale-98 touch-manipulation"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Corrigir / Voltar à Mesa</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
