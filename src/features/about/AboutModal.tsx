import { Download, Heart, Palette, Wifi, WifiOff, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import { THEME_OPTIONS, useAppStore } from '../../stores/useAppStore';
import { triggerHaptic } from '../../utils/haptics';
import { TucanaEasterEgg } from './TucanaEasterEgg';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Boutique "Grimório da Illy" dedication modal with interactive Tucana crest,
 * all three 60-30-10 color palettes, and one-tap PWA install action.
 */
export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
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

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-gold/40 bg-slate p-5 shadow-jewel"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-widest text-rose uppercase">
                  Edição Especial · v2.0
                </p>
                <h2
                  id="about-modal-title"
                  className="mt-0.5 font-serif text-2xl font-bold tracking-tight text-cashmere"
                >
                  Grimório da Illy
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  onClose();
                }}
                aria-label="Fechar Grimório da Illy"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cashmere/10 bg-elevated text-muted hover:text-cashmere active:scale-95 touch-manipulation"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4">
              <TucanaEasterEgg />
            </div>

            <section className="mt-4 rounded-2xl border border-gold/25 bg-obsidian/65 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-gold uppercase">
                <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Para a minha Manoi</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-cashmere/95">
                Feito todinho pra você brilhar nas mesas de Flesh and Blood em Brasília, montar
                seu deck de Aurora, anotar cada matchup e mostrar pro pessoal um contador que
                tem a sua cara. Te amo infinito, minha Tucana.
              </p>
            </section>

            <section className="mt-4">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
                <Palette className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>Paletas do Grimório (60-30-10)</span>
              </div>

              <div className="mt-2 space-y-2">
                {THEME_OPTIONS.map((option) => {
                  const isActive = theme === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic(15);
                        setTheme(option.id);
                      }}
                      aria-pressed={isActive}
                      className={`flex min-h-12 w-full items-center justify-between rounded-2xl border px-3.5 py-2 text-left transition-all active:scale-98 touch-manipulation ${
                        isActive
                          ? 'border-gold bg-elevated shadow-tactile'
                          : 'border-cashmere/10 bg-obsidian/55 hover:border-cashmere/25'
                      }`}
                    >
                      <div>
                        <span className="block font-display text-sm font-semibold text-cashmere">
                          {option.name}
                        </span>
                        <span className="block text-xs text-muted">{option.subtitle}</span>
                      </div>
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        {option.swatches.map((hex) => (
                          <span
                            key={hex}
                            style={{ backgroundColor: hex }}
                            className="h-4.5 w-4.5 rounded-full border border-cashmere/25"
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-cashmere/10 bg-elevated/80 px-3 py-2.5 text-xs">
              <div className="flex items-center gap-2">
                {isOnline ? (
                  <Wifi className="h-4 w-4 shrink-0 text-heal-teal" aria-hidden="true" />
                ) : (
                  <WifiOff className="h-4 w-4 shrink-0 text-pitch-yellow" aria-hidden="true" />
                )}
                <span className="text-cashmere">
                  {isInstalled
                    ? 'App instalado no aparelho · 100% offline-first'
                    : isOnline
                      ? 'Pronto para instalar na tela inicial'
                      : 'Modo offline ativo'}
                </span>
              </div>

              {canInstall && (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(20);
                    void promptInstall();
                  }}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl bg-thyme px-3 font-semibold text-cashmere hover:bg-thyme-hover active:scale-95 touch-manipulation"
                >
                  <Download className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>Instalar</span>
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
