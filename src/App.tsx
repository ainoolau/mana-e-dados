import { MotionConfig } from 'motion/react';
import { useEffect } from 'react';
import { AppShell } from './components/AppShell';
import { AboutModal } from './features/about/AboutModal';
import { FabCardDex } from './features/card-dex/FabCardDex';
import { DiceRoller } from './features/dice/DiceRoller';
import { OpponentJournal } from './features/journal/OpponentJournal';
import { FabLifeCounter } from './features/life-counter/FabLifeCounter';
import { THEME_OPTIONS, useAppStore } from './stores/useAppStore';

/**
 * Root application component synchronizing 60-30-10 theme, browser status bar color, and motion preferences.
 */
export function App() {
  const activeTab = useAppStore((state) => state.activeTab);
  const theme = useAppStore((state) => state.theme);
  const isAboutOpen = useAppStore((state) => state.isAboutOpen);
  const setAboutOpen = useAppStore((state) => state.setAboutOpen);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const themeMeta = THEME_OPTIONS.find((option) => option.id === theme);
    const metaTag = document.querySelector('meta[name="theme-color"]');
    if (themeMeta && metaTag) {
      metaTag.setAttribute('content', themeMeta.themeColorHex);
    }
  }, [theme]);

  return (
    <MotionConfig reducedMotion="user">
      <AppShell>
        {activeTab === 'table' && <FabLifeCounter />}
        {activeTab === 'cards' && <FabCardDex />}
        {activeTab === 'journal' && <OpponentJournal />}
        {activeTab === 'dice' && <DiceRoller />}
        <AboutModal isOpen={isAboutOpen} onClose={() => setAboutOpen(false)} />
      </AppShell>
    </MotionConfig>
  );
}
