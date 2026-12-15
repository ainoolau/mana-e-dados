import { useState } from 'react';
import { useWakeLock } from '../../hooks/useWakeLock';
import { CenterControlsBar } from './CenterControlsBar';
import { FirstPlayerTouch } from './FirstPlayerTouch';
import { LifeSetupModal } from './LifeSetupModal';
import { PlayerPane } from './PlayerPane';

/**
 * Split-screen 1v1 Flesh and Blood table counter with screen wake lock and modals.
 */
export function FabLifeCounter() {
  useWakeLock(true);

  const [isSetupOpen, setIsSetupOpen] = useState<boolean>(false);
  const [isFirstPlayerOpen, setIsFirstPlayerOpen] = useState<boolean>(false);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden select-none">
      <PlayerPane seat="opponent" rotated className="min-h-0 flex-1" />

      <CenterControlsBar
        onOpenSetup={() => setIsSetupOpen(true)}
        onOpenFirstPlayer={() => setIsFirstPlayerOpen(true)}
      />

      <PlayerPane seat="player" rotated={false} className="min-h-0 flex-1" />

      {isSetupOpen && <LifeSetupModal onClose={() => setIsSetupOpen(false)} />}

      {isFirstPlayerOpen && (
        <FirstPlayerTouch onClose={() => setIsFirstPlayerOpen(false)} />
      )}
    </div>
  );
}
