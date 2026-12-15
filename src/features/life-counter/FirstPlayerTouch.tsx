import { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useMultiTouchDraw } from './useMultiTouchDraw';

interface FirstPlayerTouchProps {
  onClose: () => void;
}

const RING_PALETTE: readonly string[] = [
  'border-pitch-red bg-pitch-red/20 text-pitch-red',
  'border-pitch-blue bg-pitch-blue/20 text-pitch-blue',
  'border-heal-teal bg-heal-teal/20 text-heal-teal',
  'border-pitch-yellow bg-pitch-yellow/20 text-pitch-yellow',
];

/**
 * Full-screen multi-touch surface to randomly select the starting player.
 */
export function FirstPlayerTouch({ onClose }: FirstPlayerTouchProps) {
  const {
    activeList,
    result,
    handlePointerDown,
    handlePointerMove,
    handlePointerRemove,
    resetDraw,
  } = useMultiTouchDraw(RING_PALETTE.length);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="first-player-title"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerRemove}
      onPointerCancel={handlePointerRemove}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-obsidian/95 p-4 select-none touch-none"
    >
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="relative z-10 flex items-center justify-between gap-2"
      >
        <div>
          <h2 id="first-player-title" className="font-display text-lg font-semibold text-gold">
            Quem Começa?
          </h2>
          <p className="text-xs text-muted">
            {result
              ? result.singleTouchNotice
                ? 'Apenas 1 toque detectado — sorteio em modo de tela única.'
                : 'Jogador inicial sorteado!'
              : 'Mantenham os dedos na tela por 1,5s para sortear quem começa'}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar sorteio de quem começa"
          className="flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-cashmere/15 bg-elevated text-cashmere shadow-tactile touch-manipulation"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="pointer-events-none flex flex-1 flex-col items-center justify-center text-center">
        {result === null ? (
          <div className="rounded-xl border border-cashmere/10 bg-slate/70 px-5 py-4">
            <p className="font-display text-base font-semibold text-cashmere">
              {activeList.length === 0
                ? 'Toquem e segurem na tela'
                : `${activeList.length} ${activeList.length === 1 ? 'dedo na tela' : 'dedos na tela'} — aguarde 1,5s...`}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-gold/50 bg-slate/85 px-5 py-3 shadow-tactile">
            <p className="flex items-center justify-center gap-2 font-display text-lg font-bold text-gold">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span>Começa a partida!</span>
            </p>
          </div>
        )}
      </div>

      {result === null &&
        activeList.map((point) => (
          <div
            key={point.id}
            aria-hidden="true"
            style={{ left: point.x, top: point.y }}
            className={`pointer-events-none fixed h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 transition-transform duration-100 ${RING_PALETTE[point.colorIndex]}`}
          />
        ))}

      {result !== null && (
        <div
          aria-hidden="true"
          style={{ left: result.winner.x, top: result.winner.y }}
          className="pointer-events-none fixed h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-gold bg-gold/25 ring-4 ring-gold/40"
        />
      )}

      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="relative z-10 flex items-center justify-center gap-3"
      >
        {result !== null && (
          <button
            type="button"
            onClick={resetDraw}
            className="min-h-12 flex-1 rounded-lg bg-thyme px-4 text-sm font-semibold text-cashmere shadow-tactile transition-colors duration-100 hover:bg-thyme-hover active:scale-95 touch-manipulation"
          >
            Sortear Novamente
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="min-h-12 flex-1 rounded-lg border border-cashmere/15 bg-elevated px-4 text-sm font-semibold text-cashmere shadow-tactile active:scale-95 touch-manipulation"
        >
          Fechar
        </button>
      </div>
    </div>
  );
}
