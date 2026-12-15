import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { SplashScreen } from './components/SplashScreen';
import { AboutModal } from './features/about/AboutModal';
import { FabCardDex } from './features/card-dex/FabCardDex';
import { DiceRoller } from './features/dice/DiceRoller';
import { OpponentJournal } from './features/journal/OpponentJournal';
import { FabLifeCounter } from './features/life-counter/FabLifeCounter';
import { THEME_OPTIONS, useAppStore } from './stores/useAppStore';

/**
 * Root application component synchronizing theme, splash choreography, and reduced-motion preferences.
 */
export function App() {
  const activeTab = useAppStore((state) => state.activeTab);
  const theme = useAppStore((state) => state.theme);
  const isAboutOpen = useAppStore((state) => state.isAboutOpen);
  const setAboutOpen = useAppStore((state) => state.setAboutOpen);
  const [showSplash, setShowSplash] = useState(true);

  const handleFinishSplash = useCallback(() => {
    setShowSplash(false);
  }, []);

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
      <SplashScreen visible={showSplash} onFinish={handleFinishSplash} />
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
