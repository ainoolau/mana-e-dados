import { useEffect, useState } from 'react';
import { type JournalDraftPrefill, useAppStore } from '../../stores/useAppStore';
import { useJournalStore } from '../../stores/useJournalStore';
import type { MatchupEntry } from '../../types/journal';
import { MatchupEntryForm, type MatchupFormPayload } from './MatchupEntryForm';
import { OpponentDetailView } from './OpponentDetailView';
import { OpponentListPanel } from './OpponentListPanel';

type JournalFormState =
  | { mode: 'closed' }
  | { mode: 'create'; lockedOpponentId?: string; prefill?: JournalDraftPrefill | null }
  | { mode: 'edit'; entry: MatchupEntry };

/**
 * Orchestrates the opponent list, individual dossier, matchup form, and prefilled table handoffs.
 */
export function OpponentJournal() {
  const opponents = useJournalStore((state) => state.opponents);
  const entries = useJournalStore((state) => state.entries);
  const addOpponent = useJournalStore((state) => state.addOpponent);
  const updateOpponent = useJournalStore((state) => state.updateOpponent);
  const deleteOpponent = useJournalStore((state) => state.deleteOpponent);
  const addMatchupEntry = useJournalStore((state) => state.addMatchupEntry);
  const updateMatchupEntry = useJournalStore((state) => state.updateMatchupEntry);
  const deleteMatchupEntry = useJournalStore((state) => state.deleteMatchupEntry);

  const journalDraftRequested = useAppStore((state) => state.journalDraftRequested);
  const journalDraftPrefill = useAppStore((state) => state.journalDraftPrefill);
  const clearJournalDraftRequest = useAppStore((state) => state.clearJournalDraftRequest);

  const [selectedOpponentId, setSelectedOpponentId] = useState<string | null>(null);
  const [formState, setFormState] = useState<JournalFormState>({ mode: 'closed' });

  useEffect(() => {
    if (journalDraftRequested) {
      const prefill = journalDraftPrefill;
      let matchedId: string | undefined;

      if (prefill?.opponentName) {
        const normalized = prefill.opponentName.trim().toLowerCase();
        const existing = opponents.find(
          (person) => person.name.trim().toLowerCase() === normalized,
        );
        if (existing) {
          matchedId = existing.id;
        } else {
          matchedId = addOpponent({
            name: prefill.opponentName.trim(),
            mainHero: prefill.opponentHero,
          });
        }
      }

      setFormState({
        mode: 'create',
        lockedOpponentId: matchedId,
        prefill,
      });
      clearJournalDraftRequest();
    }
  }, [
    journalDraftRequested,
    journalDraftPrefill,
    opponents,
    addOpponent,
    clearJournalDraftRequest,
  ]);

  const selectedOpponent = selectedOpponentId
    ? opponents.find((item) => item.id === selectedOpponentId) ?? null
    : null;

  const handleFormSubmit = (payload: MatchupFormPayload) => {
    if (formState.mode === 'edit') {
      updateMatchupEntry(formState.entry.id, {
        date: payload.date,
        matchup: payload.matchup,
        outcome: payload.outcome,
        notes: payload.notes,
      });
      setFormState({ mode: 'closed' });
      return;
    }

    let targetOpponentId = payload.opponentId;
    if (!targetOpponentId && payload.newOpponentName) {
      targetOpponentId = addOpponent({ name: payload.newOpponentName });
    }
    if (!targetOpponentId) {
      return;
    }

    addMatchupEntry({
      opponentId: targetOpponentId,
      date: payload.date,
      matchup: payload.matchup,
      outcome: payload.outcome,
      notes: payload.notes,
    });
    setSelectedOpponentId(targetOpponentId);
    setFormState({ mode: 'closed' });
  };

  if (formState.mode === 'create') {
    return (
      <MatchupEntryForm
        opponents={opponents}
        initialOpponentId={selectedOpponent?.id}
        lockedOpponentId={formState.lockedOpponentId}
        prefill={formState.prefill}
        onSubmit={handleFormSubmit}
        onCancel={() => setFormState({ mode: 'closed' })}
      />
    );
  }

  if (formState.mode === 'edit') {
    return (
      <MatchupEntryForm
        opponents={opponents}
        lockedOpponentId={formState.entry.opponentId}
        entry={formState.entry}
        onSubmit={handleFormSubmit}
        onCancel={() => setFormState({ mode: 'closed' })}
      />
    );
  }

  if (selectedOpponent) {
    return (
      <OpponentDetailView
        opponent={selectedOpponent}
        entries={entries}
        onBack={() => setSelectedOpponentId(null)}
        onUpdateOpponent={(updates) => updateOpponent(selectedOpponent.id, updates)}
        onDeleteOpponent={() => {
          deleteOpponent(selectedOpponent.id);
          setSelectedOpponentId(null);
        }}
        onNewMatchup={() =>
          setFormState({ mode: 'create', lockedOpponentId: selectedOpponent.id })
        }
        onEditMatchup={(entry) => setFormState({ mode: 'edit', entry })}
        onDeleteMatchup={(entryId) => deleteMatchupEntry(entryId)}
      />
    );
  }

  return (
    <OpponentListPanel
      opponents={opponents}
      entries={entries}
      onSelectOpponent={(id) => setSelectedOpponentId(id)}
      onCreateOpponent={(input) => {
        const createdId = addOpponent(input);
        setSelectedOpponentId(createdId);
      }}
      onQuickMatchup={() => setFormState({ mode: 'create' })}
    />
  );
}
