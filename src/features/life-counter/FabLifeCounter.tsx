import { useState } from 'react';
import { useWakeLock } from '../../hooks/useWakeLock';
import { useAppStore } from '../../stores/useAppStore';
import { useFabGameStore } from '../../stores/useFabGameStore';
import type { MatchupOutcome } from '../../types/journal';
import { CenterControlsBar } from './CenterControlsBar';
import { FirstPlayerTouch } from './FirstPlayerTouch';
import { LifeHistoryModal } from './LifeHistoryModal';
import { MatchSetupSheet, type SetupSheetTab } from './MatchSetupSheet';
import { PlayerPane } from './PlayerPane';
import { useRoundTimer } from './useRoundTimer';

/**
 * Clean full-art 1v1 Flesh and Blood tabletop counter with round timer, life history,
 * hero selector, opponent journal handoff, and Screen Wake Lock.
 */
export function FabLifeCounter() {
  useWakeLock(true);

  const format = useFabGameStore((state) => state.format);
  const players = useFabGameStore((state) => state.players);
  const opponentName = useFabGameStore((state) => state.opponentName);
  const lifeHistory = useFabGameStore((state) => state.lifeHistory);
  const requestJournalDraft = useAppStore((state) => state.requestJournalDraft);

  const timer = useRoundTimer(format);

  const [setupOpen, setSetupOpen] = useState(false);
  const [setupInitialTab, setSetupInitialTab] = useState<SetupSheetTab>('match');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [firstPlayerOpen, setFirstPlayerOpen] = useState(false);

  const openSetupTab = (tab: SetupSheetTab) => {
    setSetupInitialTab(tab);
    setSetupOpen(true);
  };

  const handleAnnotateMatch = () => {
    const playerLife = players.player.life;
    const opponentLife = players.opponent.life;

    let outcome: MatchupOutcome = 'practice';
    if (opponentLife === 0 && playerLife > 0) {
      outcome = 'win';
    } else if (playerLife === 0 && opponentLife > 0) {
      outcome = 'loss';
    }

    const summary = `Placar na mesa: Illy ${playerLife} x ${opponentLife} ${opponentName.trim() || 'Oponente'}.`;

    setHistoryOpen(false);
    requestJournalDraft({
      opponentName: opponentName.trim() || undefined,
      playerHero: players.player.heroName,
      opponentHero: players.opponent.heroName,
      outcome,
      notes: summary,
    });
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-obsidian select-none">
      <PlayerPane seat="opponent" rotated onOpenSetup={openSetupTab} />

      <CenterControlsBar
        formattedTime={timer.formattedTime}
        isTimerRunning={timer.isRunning}
        isLowTime={timer.isLowTime}
        isExpired={timer.isExpired}
        historyCount={lifeHistory.length}
        onToggleTimer={timer.toggle}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenFirstPlayer={() => setFirstPlayerOpen(true)}
        onOpenSetup={() => openSetupTab('match')}
        onAnnotateMatch={handleAnnotateMatch}
      />

      <PlayerPane seat="player" onOpenSetup={openSetupTab} />

      <MatchSetupSheet
        isOpen={setupOpen}
        initialTab={setupInitialTab}
        onClose={() => setSetupOpen(false)}
        onResetTimer={(nextFormat) => timer.reset(nextFormat)}
      />

      <LifeHistoryModal
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onSaveToJournal={handleAnnotateMatch}
      />

      {firstPlayerOpen && (
        <FirstPlayerTouch onClose={() => setFirstPlayerOpen(false)} />
      )}
    </div>
  );
}
