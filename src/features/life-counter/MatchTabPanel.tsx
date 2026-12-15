import { RotateCcw, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useFabGameStore } from '../../stores/useFabGameStore';
import { useJournalStore } from '../../stores/useJournalStore';
import type { FabFormat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { parsePositiveInt } from './lifeCounterHelpers';

interface MatchTabPanelProps {
  onStartFormat: (format: FabFormat, customLife?: number) => void;
}

/**
 * Opponent selector (synced with Illy's journal) and format/timer reset controls.
 */
export function MatchTabPanel({ onStartFormat }: MatchTabPanelProps) {
  const format = useFabGameStore((state) => state.format);
  const opponentName = useFabGameStore((state) => state.opponentName);
  const setOpponentName = useFabGameStore((state) => state.setOpponentName);
  const opponents = useJournalStore((state) => state.opponents);
  const [customLifeInput, setCustomLifeInput] = useState('30');

  return (
    <div className="space-y-4">
      <div>
        <label
          htmlFor="table-opponent-name"
          className="flex items-center gap-1.5 text-xs font-semibold text-muted uppercase"
        >
          <UserRound className="h-3.5 w-3.5 text-rose" aria-hidden="true" />
          <span>Quem está jogando contra você?</span>
        </label>
        <input
          id="table-opponent-name"
          type="text"
          value={opponentName}
          onChange={(event) => setOpponentName(event.target.value)}
          placeholder="Nome do oponente (puxa direto pro Diário)"
          className="mt-1.5 min-h-11 w-full rounded-xl border border-cashmere/15 bg-obsidian/70 px-3 text-sm text-cashmere placeholder:text-muted"
        />
        {opponents.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {opponents.slice(0, 6).map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  setOpponentName(person.name);
                }}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors touch-manipulation ${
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
      </div>

      <div>
        <p className="text-xs font-semibold text-muted uppercase">
          Nova Partida e Relógio
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onStartFormat('blitz')}
            className={`flex min-h-12 flex-col items-center justify-center rounded-xl border px-3 py-2 text-xs font-semibold active:scale-95 touch-manipulation ${
              format === 'blitz'
                ? 'border-gold bg-elevated text-gold'
                : 'border-cashmere/15 bg-obsidian/60 text-cashmere'
            }`}
          >
            <span>Blitz / Silver Age</span>
            <span className="text-[11px] text-muted">20 Vida · 30:00</span>
          </button>

          <button
            type="button"
            onClick={() => onStartFormat('cc')}
            className={`flex min-h-12 flex-col items-center justify-center rounded-xl border px-3 py-2 text-xs font-semibold active:scale-95 touch-manipulation ${
              format === 'cc'
                ? 'border-gold bg-elevated text-gold'
                : 'border-cashmere/15 bg-obsidian/60 text-cashmere'
            }`}
          >
            <span>Classic Constructed</span>
            <span className="text-[11px] text-muted">40 Vida · 50:00</span>
          </button>
        </div>

        <div className="mt-2 flex items-center gap-2">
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
              const parsed = parsePositiveInt(customLifeInput, 30);
              onStartFormat('custom', parsed);
            }}
            className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-gold/30 bg-thyme px-3 text-xs font-semibold text-cashmere hover:bg-thyme-hover active:scale-95 touch-manipulation"
          >
            <RotateCcw className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>Iniciar com Vida Custom</span>
          </button>
        </div>
      </div>
    </div>
  );
}
