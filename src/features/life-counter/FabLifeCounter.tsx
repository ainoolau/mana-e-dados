import { useState } from 'react';
import {
  buildMatchJournalNotes,
  resolveMatchOutcome,
} from '../../domain/turnRules';
import { useBrandIdentity } from '../../hooks/useBrandIdentity';
import { useWakeLock } from '../../hooks/useWakeLock';
import { useAppStore } from '../../stores/useAppStore';
import { useFabGameStore } from '../../stores/useFabGameStore';
import type { FabFormat, PlayerSeat } from '../../types/fab';
import type { MatchupOutcome } from '../../types/journal';
import { CenterControlsBar } from './CenterControlsBar';
import { FirstPlayerTouch } from './FirstPlayerTouch';
import { LifeHistoryModal } from './LifeHistoryModal';
import { MatchSetupSheet, type SetupSheetTab } from './MatchSetupSheet';
import { MatchStartScreen } from './MatchStartScreen';
import { PlayerPane } from './PlayerPane';
import { useRoundTimer } from './useRoundTimer';
import { VictoryOverlay } from './VictoryOverlay';

/**
 * Clean full-art 1v1 Flesh and Blood tabletop counter with pre-match lobby,
 * victory overlay, dual-visibility round/turn clocks, and journal handoff.
 */
export function FabLifeCounter() {
  useWakeLock(true);

  const game = useFabGameStore();
  const requestJournalDraft = useAppStore((state) => state.requestJournalDraft);
  const brand = useBrandIdentity();

  const timer = useRoundTimer(
    game.format,
    game.turnAccumulatedMs,
    game.turnStartedAt,
    game.matchStatus === 'playing',
    game.triggerEndOfRound,
  );

  const [setupSheet, setSetupSheet] = useState<{ open: boolean; tab: SetupSheetTab; seat: PlayerSeat }>({
    open: false,
    tab: 'match',
    seat: 'player',
  });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [firstPlayerOpen, setFirstPlayerOpen] = useState(false);

  const openSetupTab = (tab: SetupSheetTab, seat: PlayerSeat = 'player') => {
    setSetupSheet({ open: true, tab, seat });
  };

  const handleStartMatch = () => {
    game.startMatch();
    timer.reset(game.format);
    timer.start();
  };

  const handleLobbyFormatSelected = (nextFormat: FabFormat, customLife?: number) => {
    game.resetMatch(nextFormat, customLife);
    timer.reset(nextFormat);
  };

  const handleNewMatch = () => {
    game.returnToSetup();
    timer.reset(game.format);
  };

  const handleRematch = () => {
    game.rematch();
    timer.reset(game.format);
    timer.start();
  };

  const handleToggleTimer = () => {
    if (timer.isExpired) {
      if (game.isTurnTimerPaused) game.resumeTurnTimer();
      else game.pauseTurnTimer();
      return;
    }
    const willPause = timer.isRunning;
    timer.toggle();
    if (willPause) game.pauseTurnTimer();
    else game.resumeTurnTimer();
  };
  const handleAnnotateMatch = () => {
    const playerLife = game.players.player.life;
    const opponentLife = game.players.opponent.life;
    const outcome: MatchupOutcome = resolveMatchOutcome(game.winnerSeat, playerLife, opponentLife);
    const summary = buildMatchJournalNotes({
      finishReason: game.finishReason,
      winnerSeat: game.winnerSeat,
      playerLife,
      opponentLife,
      opponentName: game.opponentName,
      playerName: brand.playerSeatName,
      turnLogs: game.turnLogs,
      turnNumber: game.turnNumber,
      activeSeat: game.activeSeat,
    });
    setHistoryOpen(false);
    requestJournalDraft({
      opponentName: game.opponentName.trim() || undefined,
      playerHero: game.players.player.heroName,
      opponentHero: game.players.opponent.heroName,
      outcome,
      notes: summary,
    });
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-obsidian select-none">
      {game.matchStatus === 'setup' ? (
        <MatchStartScreen
          onOpenThemes={() => openSetupTab('themes')}
          onOpenHeroes={(seat) => openSetupTab('heroes', seat)}
          onOpenFirstPlayer={() => setFirstPlayerOpen(true)}
          onFormatSelected={handleLobbyFormatSelected}
          onStartMatch={handleStartMatch}
        />
      ) : (
        <>
          <PlayerPane
            seat="opponent"
            rotated
            roundTime={timer.formattedTime}
            turnTime={timer.formattedTurnTime}
            isLowTime={timer.isLowTime}
            isExpired={timer.isExpired}
            onOpenSetup={(tab) => openSetupTab(tab, 'opponent')}
          />

          <CenterControlsBar
            formattedTime={timer.formattedTime}
            isTimerRunning={timer.isExpired ? !game.isTurnTimerPaused : timer.isRunning}
            isLowTime={timer.isLowTime}
            isExpired={timer.isExpired}
            historyCount={game.lifeHistory.length}
            onToggleTimer={handleToggleTimer}
            onOpenHistory={() => setHistoryOpen(true)}
            onOpenFirstPlayer={() => setFirstPlayerOpen(true)}
            onOpenSetup={() => openSetupTab('match')}
            onAnnotateMatch={handleAnnotateMatch}
          />

          <PlayerPane
            seat="player"
            roundTime={timer.formattedTime}
            turnTime={timer.formattedTurnTime}
            isLowTime={timer.isLowTime}
            isExpired={timer.isExpired}
            onOpenSetup={(tab) => openSetupTab(tab, 'player')}
          />
        </>
      )}

      <MatchSetupSheet
        isOpen={setupSheet.open}
        initialTab={setupSheet.tab}
        initialHeroSeat={setupSheet.seat}
        onClose={() => setSetupSheet((prev) => ({ ...prev, open: false }))}
        onResetTimer={(nextFormat) => {
          timer.reset(nextFormat);
          game.resetClocksAndTurns();
          if (game.matchStatus === 'playing') {
            timer.start();
          }
        }}
        onRematch={handleRematch}
      />

      <LifeHistoryModal
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onSaveToJournal={handleAnnotateMatch}
      />

      <VictoryOverlay
        isOpen={game.matchStatus === 'finished'}
        winnerSeat={game.winnerSeat}
        finishReason={game.finishReason}
        opponentName={game.opponentName}
        playerState={game.players.player}
        opponentState={game.players.opponent}
        turnNumber={game.turnNumber}
        remainingRoundTime={timer.formattedTime}
        onAnnotateMatch={handleAnnotateMatch}
        onRematch={handleRematch}
        onNewMatch={handleNewMatch}
        onDismiss={game.dismissVictory}
      />

      {firstPlayerOpen && (
        <FirstPlayerTouch
          opponentName={game.opponentName}
          onSelectStarter={(seat) => game.setStartingSeat(seat)}
          onClose={() => setFirstPlayerOpen(false)}
        />
      )}
    </div>
  );
}
