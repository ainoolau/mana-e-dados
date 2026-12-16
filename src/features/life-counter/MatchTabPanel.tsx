import { ArrowLeft, RotateCcw, Sparkles, TimerReset, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useFabGameStore } from '../../stores/useFabGameStore';
import { useJournalStore } from '../../stores/useJournalStore';
import type { FabFormat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { parsePositiveInt } from './lifeCounterHelpers';
import { MatchEndPanel } from './MatchEndPanel';

interface MatchTabPanelProps {
  onStartFormat: (format: FabFormat, customLife?: number) => void;
  onResetTimer: () => void;
  onRematch: () => void;
  onCloseSheet: () => void;
  onReturnToSetup?: () => void;
}

/**
 * Opponent selector (synced with Illy's journal), format/timer reset controls,
 * and optional Pitch/AP tabletop overlay toggle.
 */
export function MatchTabPanel({
  onStartFormat,
  onResetTimer,
  onRematch,
  onCloseSheet,
  onReturnToSetup,
}: MatchTabPanelProps) {
  const format = useFabGameStore((state) => state.format);
  const matchStatus = useFabGameStore((state) => state.matchStatus);
  const opponentName = useFabGameStore((state) => state.opponentName);
  const setOpponentName = useFabGameStore((state) => state.setOpponentName);
  const showPitchTracker = useFabGameStore((state) => state.showPitchTracker);
  const setShowPitchTracker = useFabGameStore((state) => state.setShowPitchTracker);
  const returnToSetup = useFabGameStore((state) => state.returnToSetup);
  const opponents = useJournalStore((state) => state.opponents);
  const [customLifeInput, setCustomLifeInput] = useState('30');
  const handleReturn = onReturnToSetup ?? returnToSetup;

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
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-muted uppercase">
            Nova Partida e Relógio
          </p>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onResetTimer();
            }}
            className="flex min-h-8 items-center gap-1 rounded-full border border-cashmere/15 bg-obsidian/65 px-2.5 text-[11px] font-semibold text-cashmere/85 transition-colors hover:border-gold/45 hover:text-gold active:scale-95 touch-manipulation"
          >
            <TimerReset className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>Resetar Relógio</span>
          </button>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          {(
            [
              { id: 'blitz', title: 'Blitz / Silver Age', meta: '20 Vida · 30:00' },
              { id: 'cc', title: 'Classic Constructed', meta: '40 Vida · 50:00' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onStartFormat(item.id)}
              className={`flex min-h-12 flex-col items-center justify-center rounded-xl border px-3 py-2 text-xs font-semibold active:scale-95 touch-manipulation ${
                format === item.id
                  ? 'border-gold bg-elevated text-gold'
                  : 'border-cashmere/15 bg-obsidian/60 text-cashmere'
              }`}
            >
              <span>{item.title}</span>
              <span className="text-[11px] text-muted">{item.meta}</span>
            </button>
          ))}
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

      <button
        type="button"
        role="switch"
        aria-checked={showPitchTracker}
        onClick={() => {
          triggerHaptic(15);
          setShowPitchTracker(!showPitchTracker);
        }}
        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border border-cashmere/15 bg-obsidian/60 px-3.5 py-2.5 text-left transition-colors hover:border-gold/35 active:scale-99 touch-manipulation"
      >
        <span className="flex items-center gap-2 text-xs font-semibold text-cashmere">
          <Sparkles className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
          <span>Mostrar tracker de Pitch / AP na mesa</span>
        </span>
        <span
          aria-hidden="true"
          className={`flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors ${
            showPitchTracker
              ? 'border-gold/60 bg-thyme justify-end'
              : 'border-cashmere/20 bg-slate justify-start'
          }`}
        >
          <span className="h-4.5 w-4.5 rounded-full bg-cashmere shadow-tactile" />
        </span>
      </button>

      {matchStatus === 'playing' ? (
        <MatchEndPanel
          onRematch={onRematch}
          onReturnToSetup={handleReturn}
          onCloseSheet={onCloseSheet}
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            triggerHaptic(20);
            handleReturn();
          }}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-cashmere/15 bg-obsidian/70 px-3 text-xs font-semibold text-cashmere transition-colors hover:border-gold/45 hover:text-gold active:scale-98 touch-manipulation"
        >
          <ArrowLeft className="h-4 w-4 text-rose" aria-hidden="true" />
          <span>Voltar para Configurar Combate</span>
        </button>
      )}
    </div>
  );
}
