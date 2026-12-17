import type { FabFormat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';

interface LobbyModeSelectorProps {
  format: FabFormat;
  onFormatSelected: (format: FabFormat) => void;
}

const FORMAT_OPTIONS = [
  { id: 'young', title: 'Young', sub: '35:00 · Heróis Young' },
  { id: 'adult', title: 'Adult', sub: '55:00 · Heróis Adult' },
] as const;

/**
 * Game mode selector (Young 35m, Adult 55m) for the pre-match lobby.
 */
export function LobbyModeSelector({
  format,
  onFormatSelected,
}: LobbyModeSelectorProps) {
  return (
    <section className="space-y-2 rounded-2xl border border-cashmere/10 bg-slate/80 p-3.5 shadow-tactile">
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">Modo de Jogo</p>
      <div className="grid grid-cols-2 gap-2">
        {FORMAT_OPTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onFormatSelected(item.id);
            }}
            aria-pressed={format === item.id}
            className={`flex min-h-14 flex-col items-center justify-center rounded-xl border px-3 py-2 text-xs font-semibold transition-colors active:scale-95 touch-manipulation ${
              format === item.id
                ? 'border-gold bg-elevated text-gold shadow-tactile'
                : 'border-cashmere/15 bg-obsidian/60 text-cashmere'
            }`}
          >
            <span className="font-display text-sm">{item.title}</span>
            <span className="text-[11px] text-muted tabular-nums">{item.sub}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
