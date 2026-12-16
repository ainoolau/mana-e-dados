import { useState } from 'react';
import type { FabFormat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { parsePositiveInt } from './lifeCounterHelpers';

interface LobbyModeSelectorProps {
  format: FabFormat;
  customStartingLife: number;
  onFormatSelected: (format: FabFormat, customLife?: number) => void;
}

/**
 * Game mode selector (Blitz, CC, Custom) for the pre-match lobby.
 */
export function LobbyModeSelector({
  format,
  customStartingLife,
  onFormatSelected,
}: LobbyModeSelectorProps) {
  const [customLifeInput, setCustomLifeInput] = useState(() => String(customStartingLife));

  return (
    <section className="space-y-2 rounded-2xl border border-cashmere/10 bg-slate/80 p-3.5 shadow-tactile">
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">Modo de Jogo</p>
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            { id: 'blitz', title: 'Blitz', sub: '20 Vida · 30m' },
            { id: 'cc', title: 'CC', sub: '40 Vida · 50m' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onFormatSelected(item.id);
            }}
            aria-pressed={format === item.id}
            className={`flex min-h-12 flex-col items-center justify-center rounded-xl border px-3 py-2 text-xs font-semibold transition-colors active:scale-95 touch-manipulation ${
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
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={1}
          max={999}
          value={customLifeInput}
          onChange={(event) => setCustomLifeInput(event.target.value)}
          aria-label="Vida inicial customizada"
          className="min-h-11 w-24 rounded-xl border border-cashmere/15 bg-obsidian/70 px-3 text-center font-display text-sm font-bold text-cashmere tabular-nums"
        />
        <button
          type="button"
          onClick={() => {
            triggerHaptic(15);
            onFormatSelected('custom', parsePositiveInt(customLifeInput, 30));
          }}
          aria-pressed={format === 'custom'}
          className={`min-h-11 flex-1 rounded-xl border px-3 text-xs font-semibold transition-colors active:scale-95 touch-manipulation ${
            format === 'custom'
              ? 'border-gold bg-elevated text-gold shadow-tactile'
              : 'border-cashmere/15 bg-obsidian/60 text-cashmere hover:border-gold/40'
          }`}
        >
          Custom
        </button>
      </div>
    </section>
  );
}
