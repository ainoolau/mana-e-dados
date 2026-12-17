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
import { HeroPickerModal } from './HeroPickerModal';
import { LifeHistoryModal } from './LifeHistoryModal';
import { MatchSetupSheet, type SetupSheetTab } from './MatchSetupSheet';
import { MatchStartScreen } from './MatchStartScreen';
import { PlayerPane } from './PlayerPane';
import { useHeroCatalog } from './useHeroCatalog';
import { useRoundTimer } from './useRoundTimer';
import { VictoryOverlay } from './VictoryOverlay';

/**
 * Clean full-art 1v1 Flesh and Blood tabletop counter compliant with tournament TRP rules:
 * pre-match lobby, Adult 55m / Young 35m timers, dedicated 3-column hero picker,
 * dual-visibility round clock, and post-match journal handoff.
 */
export function FabLifeCounter() {
  useWakeLock(true);

  const game = useFabGameStore();
  const requestJournalDraft = useAppStore((state) => state.requestJournalDraft);
  const autoFillJournalNotes = useAppStore((state) => state.autoFillJournalNotes);
  const brand = useBrandIdentity();
  const heroCatalog = useHeroCatalog();
  const timer = useRoundTimer(game.format, game.matchStatus === 'playing');

  const [setupSheet, setSetupSheet] = useState<{ open: boolean; tab: SetupSheetTab }>({
    open: false,
    tab: 'match',
  });
  const [heroPicker, setHeroPicker] = useState<{ open: boolean; seat: PlayerSeat }>({
    open: false,
    seat: 'player',
  });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [firstPlayerOpen, setFirstPlayerOpen] = useState(false);

  const openSetupTab = (tab: SetupSheetTab) => setSetupSheet({ open: true, tab });
  const openHeroPicker = (seat: PlayerSeat = 'player') => setHeroPicker({ open: true, seat });

  const handleStartMatch = () => {
    game.startMatch();
    timer.reset(game.format);
    timer.start();
  };

  const handleLobbyFormatSelected = (nextFormat: FabFormat) => {
    game.resetMatch(nextFormat, heroCatalog.heroes);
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
      lifeHistory: game.lifeHistory,
      matchStartedAt: game.matchStartedAt,
      matchEndedAt: game.matchEndedAt ?? Date.now(),
    });
    setHistoryOpen(false);
    requestJournalDraft({
      opponentName: game.opponentName.trim() || undefined,
      playerHero: game.players.player.heroName,
      opponentHero: game.players.opponent.heroName,
      outcome,
      notes: autoFillJournalNotes ? summary : '',
      suggestedNotes: summary,
    });
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-obsidian select-none">
      {game.matchStatus === 'setup' ? (
        <MatchStartScreen
          onOpenThemes={() => openSetupTab('themes')}
          onOpenHeroes={openHeroPicker}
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
            isLowTime={timer.isLowTime}
            isExpired={timer.isExpired}
            isPaused={timer.isPaused}
            onOpenHeroPicker={() => openHeroPicker('opponent')}
          />

          <CenterControlsBar
            formattedTime={timer.formattedTime}
            isTimerRunning={timer.isRunning}
            isLowTime={timer.isLowTime}
            isExpired={timer.isExpired}
            historyCount={game.lifeHistory.length}
            onToggleTimer={timer.toggle}
            onOpenHistory={() => setHistoryOpen(true)}
            onOpenFirstPlayer={() => setFirstPlayerOpen(true)}
            onOpenSetup={() => openSetupTab('match')}
          />

          <PlayerPane
            seat="player"
            roundTime={timer.formattedTime}
            isLowTime={timer.isLowTime}
            isExpired={timer.isExpired}
            isPaused={timer.isPaused}
            onOpenHeroPicker={() => openHeroPicker('player')}
          />
        </>
      )}

      <MatchSetupSheet
        isOpen={setupSheet.open}
        initialTab={setupSheet.tab}
        heroCatalog={heroCatalog.heroes}
        onClose={() => setSetupSheet((prev) => ({ ...prev, open: false }))}
        onOpenHeroes={() => openHeroPicker('player')}
        onResetTimer={(nextFormat) => {
          timer.reset(nextFormat);
          if (game.matchStatus === 'playing') {
            timer.start();
          }
        }}
        onRematch={handleRematch}
      />

      <HeroPickerModal
        isOpen={heroPicker.open}
        initialSeat={heroPicker.seat}
        heroes={heroCatalog.heroes}
        isSyncing={heroCatalog.isSyncing}
        onClose={() => setHeroPicker((prev) => ({ ...prev, open: false }))}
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
        remainingRoundTime={timer.formattedTime}
        onAnnotateMatch={handleAnnotateMatch}
        onRematch={handleRematch}
        onNewMatch={handleNewMatch}
        onDismiss={game.dismissVictory}
      />

      {firstPlayerOpen && (
        <FirstPlayerTouch
          opponentName={game.opponentName}
          onClose={() => setFirstPlayerOpen(false)}
        />
      )}
    </div>
  );
}
