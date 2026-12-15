import { Hand, NotebookPen, SlidersHorizontal } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { useFabGameStore } from '../../stores/useFabGameStore';
import { triggerHaptic } from '../../utils/haptics';
import { formatMatchBadgeLabel } from './lifeCounterHelpers';

interface CenterControlsBarProps {
  onOpenSetup: () => void;
  onOpenFirstPlayer: () => void;
}

/**
 * Slim center divider bar with match setup, first-player touch draw, and journal shortcut.
 */
export function CenterControlsBar({
  onOpenSetup,
  onOpenFirstPlayer,
}: CenterControlsBarProps) {
  const format = useFabGameStore((state) => state.format);
  const playerStartingLife = useFabGameStore((state) => state.players.player.startingLife);
  const requestJournalDraft = useAppStore((state) => state.requestJournalDraft);

  const badgeLabel = formatMatchBadgeLabel(format, playerStartingLife);

  const handleOpenSetup = () => {
    triggerHaptic(15);
    onOpenSetup();
  };

  const handleOpenFirstPlayer = () => {
    triggerHaptic(15);
    onOpenFirstPlayer();
  };

  const handleOpenJournal = () => {
    triggerHaptic(15);
    requestJournalDraft();
  };

  return (
    <div
      role="toolbar"
      aria-label="Controles centrais da mesa"
      className="flex w-full shrink-0 items-center justify-between gap-1.5 border-y border-cashmere/10 bg-slate px-2 py-1"
    >
      <button
        type="button"
        onClick={handleOpenSetup}
        aria-label={`Configurar formato e vidas iniciais (${badgeLabel})`}
        className="flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-gold/35 bg-elevated px-2.5 text-xs font-semibold text-gold shadow-tactile transition-transform duration-100 active:scale-95 touch-manipulation"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="tabular-nums">{badgeLabel}</span>
      </button>

      <button
        type="button"
        onClick={handleOpenFirstPlayer}
        aria-label="Sortear quem começa no toque"
        className="flex min-h-12 min-w-0 flex-1 items-center justify-center gap-1 rounded-lg border border-cashmere/15 bg-elevated px-2 text-xs font-medium text-cashmere shadow-tactile transition-transform duration-100 active:scale-95 touch-manipulation"
      >
        <Hand className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
        <span className="truncate">Quem Começa?</span>
      </button>

      <button
        type="button"
        onClick={handleOpenJournal}
        aria-label="Anotar partida no caderno de oponentes"
        className="flex min-h-12 min-w-0 flex-1 items-center justify-center gap-1 rounded-lg border border-cashmere/10 bg-obsidian/70 px-2 text-xs font-medium text-muted shadow-tactile transition-colors duration-100 hover:text-cashmere active:scale-95 touch-manipulation"
      >
        <NotebookPen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">Anotar Partida</span>
      </button>
    </div>
  );
}
