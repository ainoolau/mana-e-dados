import { useEffect } from 'react';
import { AppShell } from './components/AppShell';
import { AboutModal } from './features/about/AboutModal';
import { FabCardDex } from './features/card-dex/FabCardDex';
import { DiceRoller } from './features/dice/DiceRoller';
import { OpponentJournal } from './features/journal/OpponentJournal';
import { FabLifeCounter } from './features/life-counter/FabLifeCounter';
import { useAppStore } from './stores/useAppStore';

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

  return (
    <AppShell>
      {activeTab === 'table' && <FabLifeCounter />}
      {activeTab === 'cards' && <FabCardDex />}
      {activeTab === 'journal' && <OpponentJournal />}
      {activeTab === 'dice' && <DiceRoller />}
      <AboutModal isOpen={isAboutOpen} onClose={() => setAboutOpen(false)} />
    </AppShell>
  );
}
