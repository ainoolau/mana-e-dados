import { Download, ExternalLink, Heart, Mail, Palette, ShieldCheck, UserRound, Wifi, WifiOff, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { ManoiCrest } from '../../components/ManoiCrest';
import { ThemePalettePicker } from '../../components/ThemePalettePicker';
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from '../../config/support';
import { useBrandIdentity } from '../../hooks/useBrandIdentity';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import { useAuthStore } from '../../stores/useAuthStore';
import { triggerHaptic } from '../../utils/haptics';
import { TucanaEasterEgg } from './TucanaEasterEgg';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Adaptive About & Palettes modal: neutral Grimório FaB for guests/friends,
 * personalized dedication + Tucana crest exclusively in VIP mode.
 */
export function AboutModal({ isOpen, onClose }: AboutModalProps) {
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);
  const brand = useBrandIdentity();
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
                  {brand.showDedication ? 'Edição Especial' : 'Flesh and Blood TCG'}
                </p>
                <h2
                  id="about-modal-title"
                  className="mt-0.5 font-serif text-2xl font-bold tracking-tight text-cashmere"
                >
                  {brand.appTitle}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  onClose();
                }}
                aria-label={`Fechar ${brand.appTitle}`}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cashmere/10 bg-elevated text-muted hover:text-cashmere active:scale-95 touch-manipulation"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {brand.showDedication ? (
              <>
                <div className="mt-4">
                  <TucanaEasterEgg />
                </div>

                <section className="mt-4 rounded-2xl border border-gold/25 bg-obsidian/65 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-gold uppercase">
                    <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Para a minha Manoi</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-cashmere/95">
                    Feito todinho pra você brilhar nas mesas de Flesh and Blood, montar seu deck
                    de Aurora, anotar cada matchup e mostrar pro pessoal um contador que tem a sua
                    cara. Te amo infinito, minha Tucana.
                  </p>
                </section>
              </>
            ) : (
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-cashmere/10 bg-obsidian/65 p-4">
                <ManoiCrest className="h-14 w-14 shrink-0 rounded-2xl shadow-tactile" />
                <p className="text-xs leading-relaxed text-muted">
                  Contador de vida 1v1, relógio oficial Adult/Young, busca de cartas, deckbuilder
                  com coleção, diário de matchups e dados d20 prontos para jogar offline.
                </p>
              </div>
            )}

            <section className="mt-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
                <Palette className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>Paletas do Grimório</span>
              </div>
              <ThemePalettePicker />
            </section>

            <button
              type="button"
              onClick={() => {
                triggerHaptic(15);
                onClose();
                setAuthModalOpen(true);
              }}
              className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-cashmere/15 bg-elevated px-4 text-xs font-semibold text-cashmere hover:border-gold/40 touch-manipulation"
            >
              <UserRound className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>Conta, Nome na Mesa e Sincronização</span>
            </button>

            <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-cashmere/10 bg-elevated/80 px-3 py-2.5 text-xs">
              <div className="flex items-center gap-2">
                {isOnline ? (
                  <Wifi className="h-4 w-4 shrink-0 text-heal-teal" aria-hidden="true" />
                ) : (
                  <WifiOff className="h-4 w-4 shrink-0 text-pitch-yellow" aria-hidden="true" />
                )}
                <span className="text-cashmere">
                  {isInstalled
                    ? 'App instalado · funciona mesmo sem internet'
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

            <div className="mt-3 space-y-1 text-center">
              <a
                href="/privacidade.html"
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-9 w-full items-center justify-center gap-1.5 text-[11px] font-medium text-muted transition-colors hover:text-gold"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-heal-teal" aria-hidden="true" />
                <span>Segurança e Política de Privacidade (LGPD)</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={SUPPORT_MAILTO}
                className="flex min-h-9 w-full items-center justify-center gap-1.5 text-[11px] font-medium text-muted transition-colors hover:text-gold"
              >
                <Mail className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>Suporte: {SUPPORT_EMAIL}</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
