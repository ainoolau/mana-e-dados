import { useEffect, useState } from 'react';
import { Heart, Sparkles, Wifi, WifiOff, X } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { triggerHaptic } from '../../utils/haptics';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const APP_VERSION = 'v0.1.0';

/**
 * Discreet application modal showing offline status, dedication, and visual theme selector.
 */
export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const isDuoCampaign = theme === 'duo-campaign';

  const handleSelectTheme = (nextTheme: 'arcane' | 'duo-campaign') => {
    triggerHaptic(15);
    setTheme(nextTheme);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-gold/40 bg-slate p-5 shadow-tactile"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wider text-gold uppercase">
              Mana &amp; Dados {APP_VERSION}
            </p>
            <h2
              id="about-modal-title"
              className="mt-1 font-display text-xl font-semibold tracking-tight text-cashmere"
            >
              Feito para a mesa real
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onClose();
            }}
            aria-label="Fechar janela Sobre"
            className="flex min-h-12 min-w-12 items-center justify-center rounded-xl border border-cashmere/10 bg-elevated text-muted transition-colors duration-100 hover:text-cashmere active:scale-95 touch-manipulation"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-cashmere/10 bg-elevated px-3 py-2.5 text-xs">
          {isOnline ? (
            <Wifi className="h-4 w-4 shrink-0 text-heal-teal" aria-hidden="true" />
          ) : (
            <WifiOff className="h-4 w-4 shrink-0 text-pitch-yellow" aria-hidden="true" />
          )}
          <span className="text-cashmere">
            {isOnline
              ? 'PWA pronto e conectado — dados sincronizados localmente no aparelho.'
              : 'Modo offline ativo — mesa, decks, caderno e dados seguem funcionando.'}
          </span>
        </div>

        <section className="mt-4 rounded-xl border border-gold/25 bg-obsidian/70 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-gold uppercase">
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dedicatória</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-cashmere">
            Para cada partida disputada turno a turno, cada anotação de sideboard entre rodadas
            e cada rolagem dramática de d20 à luz da mesa. Que este caderno acompanhe muitas
            campanhas e vitórias juntos.
          </p>
        </section>

        <section className="mt-4">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
            <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>Tema Visual</span>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleSelectTheme('arcane')}
              aria-pressed={!isDuoCampaign}
              className={`min-h-12 rounded-xl border px-3 py-2.5 text-left transition-all duration-100 active:scale-95 touch-manipulation ${
                !isDuoCampaign
                  ? 'border-gold bg-elevated text-cashmere shadow-tactile'
                  : 'border-cashmere/10 bg-obsidian/60 text-muted hover:text-cashmere'
              }`}
            >
              <span className="block font-display text-sm font-semibold">Arcane Dark</span>
              <span className="mt-0.5 block text-xs text-muted">Obsidiana e ouro</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectTheme('duo-campaign')}
              aria-pressed={isDuoCampaign}
              className={`min-h-12 rounded-xl border px-3 py-2.5 text-left transition-all duration-100 active:scale-95 touch-manipulation ${
                isDuoCampaign
                  ? 'border-gold bg-elevated text-cashmere shadow-tactile'
                  : 'border-cashmere/10 bg-obsidian/60 text-muted hover:text-cashmere'
              }`}
            >
              <span className="block font-display text-sm font-semibold">Campanha a Dois</span>
              <span className="mt-0.5 block text-xs text-muted">Ametista quente</span>
            </button>
          </div>
        </section>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onClose();
            }}
            className="min-h-12 min-w-12 rounded-xl bg-thyme px-5 text-sm font-semibold text-cashmere transition-colors duration-100 hover:bg-thyme-hover active:scale-95 touch-manipulation"
          >
            Voltar para o app
          </button>
        </div>
      </div>
    </div>
  );
}
