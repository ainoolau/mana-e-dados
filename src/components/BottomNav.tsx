import type { ComponentType } from 'react';
import { BookOpen, Dices, Layers, Swords } from 'lucide-react';
import { type AppTab, useAppStore } from '../stores/useAppStore';
import { triggerHaptic } from '../utils/haptics';

interface NavTabItem {
  id: AppTab;
  label: string;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const NAV_TABS: readonly NavTabItem[] = [
  { id: 'table', label: 'Mesa', icon: Swords },
  { id: 'cards', label: 'Cartas & Decks', icon: Layers },
  { id: 'journal', label: 'Anotações', icon: BookOpen },
  { id: 'dice', label: 'Dados', icon: Dices },
];

/**
 * Fixed bottom navigation bar with touch-first (>= 48x48px) targets and haptic feedback.
 */
export function BottomNav() {
  const activeTab = useAppStore((state) => state.activeTab);
  const setActiveTab = useAppStore((state) => state.setActiveTab);

  const handleTabSelect = (tab: AppTab) => {
    if (tab === activeTab) {
      return;
    }

    triggerHaptic(15);
    setActiveTab(tab);
  };

  return (
    <nav
      aria-label="Navegação principal"
      className="shrink-0 border-t border-cashmere/10 bg-slate pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid h-16 grid-cols-4">
        {NAV_TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => handleTabSelect(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-12 min-w-12 flex-col items-center justify-center gap-1 px-1 text-xs font-medium transition-colors duration-100 touch-manipulation ${
                isActive ? 'text-gold' : 'text-muted hover:text-cashmere'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-0.5 w-10 rounded-full bg-gold"
                />
              )}
              <Icon className="h-5 w-5 shrink-0" aria-hidden={true} />
              <span className="max-w-full truncate leading-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
