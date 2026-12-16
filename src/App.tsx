import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { SplashScreen } from './components/SplashScreen';
import { hasVipUnlockQuery, VIP_QUERY_PARAM } from './domain/vipAccess';
import { AboutModal } from './features/about/AboutModal';
import { AuthModal } from './features/auth/AuthModal';
import { AuthWelcomeModal } from './features/auth/AuthWelcomeModal';
import { FabCardDex } from './features/card-dex/FabCardDex';
import { DiceRoller } from './features/dice/DiceRoller';
import { OpponentJournal } from './features/journal/OpponentJournal';
import { FabLifeCounter } from './features/life-counter/FabLifeCounter';
import { useBrandIdentity } from './hooks/useBrandIdentity';
import { THEME_OPTIONS, useAppStore } from './stores/useAppStore';
import { useAuthStore } from './stores/useAuthStore';

/**
 * Root application component synchronizing theme, VIP mode, optional auth, and splash choreography.
 */
export function App() {
  const activeTab = useAppStore((state) => state.activeTab);
  const theme = useAppStore((state) => state.theme);
  const isAboutOpen = useAppStore((state) => state.isAboutOpen);
  const setAboutOpen = useAppStore((state) => state.setAboutOpen);
  const initAuth = useAuthStore((state) => state.initAuth);
  const unlockLocalVip = useAuthStore((state) => state.unlockLocalVip);
  const brand = useBrandIdentity();
  const [showSplash, setShowSplash] = useState(true);

  const handleFinishSplash = useCallback(() => {
    setShowSplash(false);
  }, []);

  useEffect(() => {
    if (hasVipUnlockQuery(window.location.search)) {
      unlockLocalVip();
      const cleaned = new URL(window.location.href);
      cleaned.searchParams.delete(VIP_QUERY_PARAM);
      window.history.replaceState({}, '', cleaned.pathname + cleaned.search + cleaned.hash);
    }
    void initAuth();
  }, [initAuth, unlockLocalVip]);

  useEffect(() => {
    document.title = brand.appTitle;
  }, [brand.appTitle]);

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
        <AuthModal />
        <AuthWelcomeModal />
      </AppShell>
    </MotionConfig>
  );
}
