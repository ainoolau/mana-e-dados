import type { ReactNode } from 'react';
import { useAppStore } from '../stores/useAppStore';
import { BottomNav } from './BottomNav';

interface AppShellProps {
  children: ReactNode;
}

const APP_VERSION = 'v0.1.0';

/**
 * Mobile-first 100dvh application shell with conditional header and bottom navigation.
 */
export function AppShell({ children }: AppShellProps) {
  const activeTab = useAppStore((state) => state.activeTab);
  const setAboutOpen = useAppStore((state) => state.setAboutOpen);
  const isTableTab = activeTab === 'table';

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden overscroll-none bg-obsidian text-cashmere">
      {!isTableTab && (
        <header className="flex shrink-0 items-center justify-between border-b border-cashmere/10 bg-slate px-4 py-1">
          <span className="font-display text-base font-semibold tracking-tight text-cashmere">
            Mana &amp; Dados
          </span>
          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            aria-label="Sobre o aplicativo Mana & Dados"
            className="flex min-h-12 min-w-12 items-center justify-center rounded-lg px-3 text-xs font-medium text-muted transition-colors duration-100 hover:text-gold touch-manipulation"
          >
            {APP_VERSION}
          </button>
        </header>
      )}

      <main
        className={`min-h-0 flex-1 ${
          isTableTab
            ? 'select-none overflow-hidden'
            : 'overflow-y-auto overscroll-contain px-4 py-4'
        }`}
      >
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
