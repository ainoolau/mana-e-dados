import { Palette, Sparkles, Swords, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { ManoiCrest } from '../../components/ManoiCrest';
import { ThemePalettePicker } from '../../components/ThemePalettePicker';
import { useBrandIdentity } from '../../hooks/useBrandIdentity';
import { useAppStore } from '../../stores/useAppStore';
import { useFabGameStore } from '../../stores/useFabGameStore';
import type { FabFormat, PlayerSeat } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { HeroPickerGrid } from './HeroPickerGrid';
import { MatchTabPanel } from './MatchTabPanel';

export type SetupSheetTab = 'match' | 'heroes' | 'themes';

interface MatchSetupSheetProps {
  isOpen: boolean;
  initialTab: SetupSheetTab;
  initialHeroSeat?: PlayerSeat;
  onClose: () => void;
  onResetTimer: (format: FabFormat) => void;
  onRematch: () => void;
}

/**
 * Boutique 3-tab bottom sheet for opponent selection, hero artwork, and 60-30-10 color themes.
 */
export function MatchSetupSheet({
  isOpen,
  initialTab,
  initialHeroSeat = 'player',
  onClose,
  onResetTimer,
  onRematch,
}: MatchSetupSheetProps) {
  const format = useFabGameStore((state) => state.format);
  const resetMatch = useFabGameStore((state) => state.resetMatch);
  const returnToSetup = useFabGameStore((state) => state.returnToSetup);
  const setAboutOpen = useAppStore((state) => state.setAboutOpen);
  const brand = useBrandIdentity();
  const [tab, setTab] = useState<SetupSheetTab>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const handleStartFormat = (nextFormat: FabFormat, customLife?: number) => {
    triggerHaptic(25);
    resetMatch(nextFormat, customLife);
    onResetTimer(nextFormat);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-setup-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-obsidian/80 p-3 backdrop-blur-xs sm:items-center"
        >
          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-gold/35 bg-slate p-5 shadow-jewel"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="match-setup-title"
                className="font-serif text-xl font-bold text-cashmere"
              >
                {brand.isVip ? 'Mesa da Illy' : 'Configurar Mesa'}
              </h2>
              <button
                type="button"
                aria-label="Fechar configurações da mesa"
                onClick={onClose}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cashmere/10 bg-elevated text-muted hover:text-cashmere touch-manipulation"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl bg-obsidian/60 p-1">
              {(
                [
                  { id: 'match', label: 'Partida', icon: Swords },
                  { id: 'heroes', label: 'Heróis', icon: Sparkles },
                  { id: 'themes', label: 'Cores', icon: Palette },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(15);
                    setTab(id);
                  }}
                  className={`flex min-h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors touch-manipulation ${
                    tab === id
                      ? 'bg-elevated text-gold shadow-tactile'
                      : 'text-muted hover:text-cashmere'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="mt-4">
              {tab === 'match' && (
                <MatchTabPanel
                  onStartFormat={handleStartFormat}
                  onResetTimer={() => {
                    onResetTimer(format);
                    onClose();
                  }}
                  onRematch={onRematch}
                  onCloseSheet={onClose}
                  onReturnToSetup={() => {
                    triggerHaptic(20);
                    returnToSetup();
                    onResetTimer(format);
                    onClose();
                  }}
                />
              )}

              {tab === 'heroes' && (
                <HeroPickerGrid
                  key={initialHeroSeat}
                  initialSeat={initialHeroSeat}
                  onHeroApplied={onClose}
                />
              )}

              {tab === 'themes' && (
                <div className="space-y-2.5">
                  <ThemePalettePicker />

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(15);
                      onClose();
                      setAboutOpen(true);
                    }}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-gold/30 bg-obsidian/70 text-xs font-semibold text-gold transition-colors hover:bg-elevated active:scale-98 touch-manipulation"
                  >
                    <ManoiCrest className="h-6 w-6 rounded-md" />
                    <span>
                      {brand.showDedication
                        ? 'Abrir Grimório da Illy e Dedicatória'
                        : `Sobre o ${brand.appTitle} e Conta`}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
