import { Palette } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAppStore } from '../stores/useAppStore';
import { triggerHaptic } from '../utils/haptics';
import { BottomNav } from './BottomNav';

interface AppShellProps {
  children: ReactNode;
}

/**
 * Boutique 100dvh PWA layout shell with discreet crest header on scrollable tabs and locked tabletop mode.
 */
export function AppShell({ children }: AppShellProps) {
  const activeTab = useAppStore((state) => state.activeTab);
  const cycleTheme = useAppStore((state) => state.cycleTheme);
  const setAboutOpen = useAppStore((state) => state.setAboutOpen);

  const isTable = activeTab === 'table';

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden overscroll-none bg-obsidian text-cashmere">
      {!isTable && (
        <header className="z-20 flex shrink-0 items-center justify-between border-b border-cashmere/10 bg-slate/85 px-4 py-2 backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              setAboutOpen(true);
            }}
            aria-label="Abrir Grimório da Illy e dedicatória"
            className="flex min-h-12 items-center gap-2.5 rounded-xl pr-2 text-left transition-transform duration-100 active:scale-95 touch-manipulation"
          >
            <img
              src="/icons/icon-192.png"
              alt="Brasão Manoi"
              className="h-9 w-9 rounded-lg border border-gold/40 shadow-tactile"
            />
            <div>
              <span className="block font-serif text-lg font-bold leading-tight tracking-wide text-cashmere">
                Grimório da Illy
              </span>
              <span className="block text-[11px] font-medium tracking-wide text-rose">
                Flesh &amp; Blood · v2.0
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              cycleTheme();
            }}
            aria-label="Alternar paleta de cores do aplicativo"
            className="flex min-h-12 min-w-12 items-center justify-center gap-1.5 rounded-xl border border-gold/25 bg-elevated/80 px-3 text-xs font-medium text-gold transition-all duration-150 hover:border-gold/50 active:scale-95 touch-manipulation"
          >
            <Palette className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Cores</span>
          </button>
        </header>
      )}

      <main
        className={
          isTable
            ? 'flex-1 min-h-0 overflow-hidden select-none'
            : 'flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pt-4 pb-6'
        }
      >
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
