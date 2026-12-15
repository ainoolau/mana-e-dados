import { BookOpen, Dices, Layers, Swords, type LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { type AppTab, useAppStore } from '../stores/useAppStore';
import { triggerHaptic } from '../utils/haptics';

interface NavItem {
  id: AppTab;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: 'table', label: 'Mesa', icon: Swords },
  { id: 'cards', label: 'Cartas', icon: Layers },
  { id: 'journal', label: 'Diário', icon: BookOpen },
  { id: 'dice', label: 'Dados', icon: Dices },
];

/**
 * Boutique touch-first bottom navigation bar with spring active pill indicator.
 */
export function BottomNav() {
  const activeTab = useAppStore((state) => state.activeTab);
  const setActiveTab = useAppStore((state) => state.setActiveTab);

  const handleSelect = (tab: AppTab) => {
    if (tab === activeTab) {
      return;
    }
    triggerHaptic(15);
    setActiveTab(tab);
  };

  return (
    <nav
      aria-label="Navegação principal"
      className="z-30 shrink-0 border-t border-cashmere/10 bg-slate/90 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid h-16 max-w-xl grid-cols-4 px-2">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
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
              <Icon className="relative z-10 h-5 w-5" aria-hidden="true" />
              <span className="relative z-10 truncate leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
