import { useEffect } from 'react';
import { AppShell } from './components/AppShell';
import { FabCardDex } from './features/card-dex/FabCardDex';
import { FabLifeCounter } from './features/life-counter/FabLifeCounter';
import { type AppTab, useAppStore } from './stores/useAppStore';

interface TabPlaceholder {
  title: string;
  description: string;
}

const TAB_PLACEHOLDERS: Record<Exclude<AppTab, 'table' | 'cards'>, TabPlaceholder> = {
  journal: {
    title: 'Anotações de Matchups',
    description:
      'Caderno individual por oponente, tendências de jogo e histórico de confrontos em preparação.',
  },
  dice: {
    title: 'Dados de RPG',
    description:
      'Rolador poliedral d4 a d100 com Vantagem, Desvantagem e histórico em preparação.',
  },
};

/**
 * Root application component synchronizing persisted theme and rendering active tab views.
 */
export function App() {
  const activeTab = useAppStore((state) => state.activeTab);
  const theme = useAppStore((state) => state.theme);
  const isAboutOpen = useAppStore((state) => state.isAboutOpen);
  const setAboutOpen = useAppStore((state) => state.setAboutOpen);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const placeholder =
    activeTab === 'table' || activeTab === 'cards' ? null : TAB_PLACEHOLDERS[activeTab];

  return (
    <AppShell>
      {activeTab === 'table' ? (
        <FabLifeCounter />
      ) : activeTab === 'cards' ? (
        <FabCardDex />
      ) : (
        placeholder && (
          <section
            aria-label={placeholder.title}
            className="flex h-full flex-col items-center justify-center px-4 text-center"
          >
            <div className="w-full max-w-sm rounded-xl border border-cashmere/10 bg-slate p-6 shadow-tactile">
              <h1 className="font-display text-xl font-semibold tracking-tight text-gold">
                {placeholder.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {placeholder.description}
              </p>
            </div>
          </section>
        )
      )}

      {isAboutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="temp-about-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4"
        >
          <div className="w-full max-w-sm rounded-xl border border-gold/45 bg-elevated p-5 shadow-tactile">
            <h2
              id="temp-about-title"
              className="font-display text-lg font-semibold tracking-tight text-cashmere"
            >
              Sobre o Mana &amp; Dados
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Versão base v0.1.0. O modal completo com dedicatória e seletor de tema será
              integrado na etapa dedicada (TASK 07).
            </p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                className="min-h-12 min-w-12 rounded-lg bg-thyme px-4 text-sm font-medium text-cashmere transition-colors duration-100 hover:bg-thyme-hover touch-manipulation"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
