import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { type AppTab, useAppStore } from '../stores/useAppStore';
import { triggerHaptic } from '../utils/haptics';
import { NavTabIcon } from './NavTabIcon';

interface NavItem {
  id: AppTab;
  label: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: 'table', label: 'Mesa' },
  { id: 'cards', label: 'Cartas' },
  { id: 'journal', label: 'Diário' },
  { id: 'dice', label: 'Dados' },
];

/**
 * Boutique touch-first bottom navigation bar with spring pill slide and bespoke icon animations.
 */
export function BottomNav() {
  const activeTab = useAppStore((state) => state.activeTab);
  const setActiveTab = useAppStore((state) => state.setActiveTab);
  const [pulseCount, setPulseCount] = useState(0);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setPulseCount((prev) => prev + 1);
  }, [activeTab]);

  const handleSelect = (tab: AppTab) => {
    triggerHaptic(15);
    if (tab === activeTab) {
      setPulseCount((prev) => prev + 1);
      return;
    }
    setActiveTab(tab);
  };

  return (
    <nav
      aria-label="Navegação principal"
      className="z-30 shrink-0 border-t border-cashmere/10 bg-slate/90 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid h-16 max-w-xl grid-cols-4 px-2">
        {NAV_ITEMS.map(({ id, label }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelect(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-12 min-w-12 flex-col items-center justify-center gap-1 rounded-xl px-1 text-xs font-medium transition-colors duration-150 active:scale-95 touch-manipulation ${
                isActive ? 'text-gold' : 'text-muted hover:text-cashmere'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="bottom-nav-active-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2 inset-y-1.5 rounded-xl border border-gold/30 bg-elevated/85 shadow-tactile"
                />
              )}
              <NavTabIcon
                tab={id}
                isActive={isActive}
                animateKey={isActive ? pulseCount : 0}
              />
              <span className="relative z-10 truncate leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
