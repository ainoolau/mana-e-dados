import { ArrowLeft, Flag, Handshake, RefreshCw, Trophy } from 'lucide-react';
import { useState } from 'react';
import { useFabGameStore } from '../../stores/useFabGameStore';
import { triggerHaptic } from '../../utils/haptics';

type PendingEndAction = 'concede-player' | 'concede-opponent' | 'agreed-draw' | 'rematch' | 'lobby';

interface MatchEndPanelProps {
  onRematch: () => void;
  onReturnToSetup: () => void;
  onCloseSheet: () => void;
}

/**
 * Compact in-match controls for concession, agreed draw, instant rematch, or lobby abort.
 */
export function MatchEndPanel({ onRematch, onReturnToSetup, onCloseSheet }: MatchEndPanelProps) {
  const concedeMatch = useFabGameStore((state) => state.concedeMatch);
  const declareDraw = useFabGameStore((state) => state.declareDraw);
  const [pendingAction, setPendingAction] = useState<PendingEndAction | null>(null);

  const actions = [
    {
      id: 'concede-player' as const,
      label: 'Me Render',
      confirmLabel: 'Confirmar: Me Render?',
      icon: Flag,
      tone: 'border-pitch-red/35 bg-obsidian/70 text-cashmere hover:border-pitch-red/65',
      run: () => { concedeMatch('player'); onCloseSheet(); },
    },
    {
      id: 'concede-opponent' as const,
      label: 'Oponente Rendeu',
      confirmLabel: 'Confirmar: Vitória?',
      icon: Trophy,
      tone: 'border-gold/35 bg-obsidian/70 text-cashmere hover:border-gold/65',
      run: () => { concedeMatch('opponent'); onCloseSheet(); },
    },
    {
      id: 'agreed-draw' as const,
      label: 'Encerrar como Empate',
      confirmLabel: 'Confirmar Empate?',
      icon: Handshake,
      tone: 'border-pitch-yellow/35 bg-obsidian/70 text-cashmere hover:border-pitch-yellow/65',
      run: () => { declareDraw('agreed-draw'); onCloseSheet(); },
    },
    {
      id: 'rematch' as const,
      label: 'Revanche',
      confirmLabel: 'Confirmar Revanche?',
      icon: RefreshCw,
      tone: 'border-gold/40 bg-elevated text-gold hover:border-gold/70',
      run: () => { onRematch(); onCloseSheet(); },
    },
  ];

  const handleActionClick = (id: PendingEndAction, run: () => void) => {
    triggerHaptic(20);
    if (pendingAction !== id) {
      setPendingAction(id);
      return;
    }
    setPendingAction(null);
    run();
  };

  return (
    <div className="space-y-2 rounded-2xl border border-cashmere/15 bg-obsidian/55 p-3">
      <p className="text-[11px] font-semibold tracking-wide text-muted uppercase">
        Encerrar Partida Atual
      </p>
      <div className="grid grid-cols-2 gap-2">
        {actions.map(({ id, label, confirmLabel, icon: Icon, tone, run }) => {
          const isConfirming = pendingAction === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleActionClick(id, run)}
              className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors active:scale-98 touch-manipulation ${
                isConfirming ? 'border-gold bg-thyme text-cashmere' : tone
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{isConfirming ? confirmLabel : label}</span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => handleActionClick('lobby', onReturnToSetup)}
        className={`flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors active:scale-98 touch-manipulation ${
          pendingAction === 'lobby'
            ? 'border-pitch-red/65 bg-pitch-red/20 text-cashmere'
            : 'border-cashmere/15 bg-obsidian/70 text-muted hover:border-gold/40 hover:text-cashmere'
        }`}
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          {pendingAction === 'lobby' ? 'Confirmar: Encerrar por Erro / Lobby?' : 'Encerrar por Erro / Lobby'}
        </span>
      </button>
    </div>
  );
}
