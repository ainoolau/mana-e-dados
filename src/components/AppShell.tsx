import { Palette, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { useBrandIdentity } from '../hooks/useBrandIdentity';
import { useAppStore } from '../stores/useAppStore';
import { useAuthStore } from '../stores/useAuthStore';
import { triggerHaptic } from '../utils/haptics';
import { BottomNav } from './BottomNav';
import { ManoiCrest } from './ManoiCrest';

interface AppShellProps {
  children: ReactNode;
}

/**
 * Boutique 100dvh PWA layout shell adapting branding between Grimório FaB and VIP mode.
 */
export function AppShell({ children }: AppShellProps) {
  const activeTab = useAppStore((state) => state.activeTab);
  const cycleTheme = useAppStore((state) => state.cycleTheme);
  const setAboutOpen = useAppStore((state) => state.setAboutOpen);
  const user = useAuthStore((state) => state.user);
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);
  const brand = useBrandIdentity();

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
            aria-label={`Abrir sobre o ${brand.appTitle}`}
            className="flex min-h-12 items-center gap-2.5 rounded-xl pr-2 text-left transition-transform duration-100 active:scale-95 touch-manipulation"
          >
            <ManoiCrest className="h-9 w-9 shrink-0 rounded-lg shadow-tactile" />
            <div>
              <span className="block font-serif text-lg font-bold leading-tight tracking-wide text-cashmere">
                {brand.appTitle}
              </span>
              <span className="block text-[11px] font-medium tracking-wide text-rose">
                Flesh &amp; Blood
              </span>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(15);
                setAuthModalOpen(true);
              }}
              aria-label="Abrir conta e perfil"
              className="relative flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-cashmere/15 bg-elevated/80 text-cashmere transition-colors hover:border-gold/45 active:scale-95 touch-manipulation"
            >
              <UserRound className="h-4 w-4" aria-hidden="true" />
              {user && (
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-heal-teal" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic(15);
                cycleTheme();
              }}
              aria-label="Alternar paleta de cores do aplicativo"
              className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border border-gold/25 bg-elevated/80 px-3 text-xs font-medium text-gold transition-all duration-150 hover:border-gold/50 active:scale-95 touch-manipulation"
            >
              <Palette className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Cores</span>
            </button>
          </div>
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
