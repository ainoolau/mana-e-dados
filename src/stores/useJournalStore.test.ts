import { beforeEach, describe, expect, it } from 'vitest';
import { getTodayIsoDate } from '../domain/journalFilters';
import { useJournalStore } from './useJournalStore';

describe('useJournalStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useJournalStore.setState({ opponents: [], entries: [] });
  });

  it('creates, updates, and cascade-deletes opponents and their matchup entries', () => {
    const store = useJournalStore.getState();

    const aliceId = store.addOpponent({
      name: '  Alice  ',
      mainHero: '  Ira, Crimson Haze ',
      generalNotes: 'Joga defensivo nos primeiros turnos.',
      accentColor: 'red',
    });
    const brunoId = store.addOpponent({
      name: 'Bruno',
      accentColor: 'blue',
    });

    let state = useJournalStore.getState();
    expect(state.opponents).toHaveLength(2);
    expect(state.opponents[0]).toMatchObject({
      id: aliceId,
      name: 'Alice',
      mainHero: 'Ira, Crimson Haze',
      generalNotes: 'Joga defensivo nos primeiros turnos.',
      accentColor: 'red',
    });
    expect(state.opponents[1]).toMatchObject({
      id: brunoId,
      name: 'Bruno',
      mainHero: undefined,
      generalNotes: '',
      accentColor: 'blue',
    });

    store.updateOpponent(aliceId, {
      name: 'Alice M.',
      mainHero: '   ',
      generalNotes: 'Tende a blefar reacoes.',
      accentColor: 'gold',
    });

    state = useJournalStore.getState();
    expect(state.opponents[0]).toMatchObject({
      name: 'Alice M.',
      mainHero: undefined,
      generalNotes: 'Tende a blefar reacoes.',
      accentColor: 'gold',
    });

    store.addMatchupEntry({
      opponentId: aliceId,
      date: '2026-05-01',
      matchup: 'Bravo vs Ira',
      outcome: 'win',
      notes: 'Dominate fechou o jogo.',
    });
    const brunoEntryId = store.addMatchupEntry({
      opponentId: brunoId,
      date: '2026-05-02',
      matchup: 'Bravo vs Kano',
      outcome: 'loss',
      notes: 'Precisa de Arcane Barrier 3.',
    });

    store.deleteOpponent(aliceId);

    state = useJournalStore.getState();
    expect(state.opponents.map((item) => item.id)).toEqual([brunoId]);
    expect(state.entries.map((item) => item.id)).toEqual([brunoEntryId]);
  });

  it('creates, updates, and deletes matchup entries with default local ISO date', () => {
    const store = useJournalStore.getState();
    const oppId = store.addOpponent({ name: 'Carla' });

    const entryId = store.addMatchupEntry({
      opponentId: oppId,
      matchup: 'Dorinthea vs Dash',
      outcome: 'practice',
      notes: 'Testando sideboard de defesa.',
    });

    let state = useJournalStore.getState();
    expect(state.entries).toHaveLength(1);
    expect(state.entries[0]).toMatchObject({
      id: entryId,
      opponentId: oppId,
      date: getTodayIsoDate(),
      matchup: 'Dorinthea vs Dash',
      outcome: 'practice',
      notes: 'Testando sideboard de defesa.',
    });

    store.updateMatchupEntry(entryId, {
      date: '2026-06-15',
      matchup: 'Dorinthea vs Dash I/O',
      outcome: 'win',
      notes: 'Segurar Steelblade Supremacy para o turno decisivo.',
    });

    state = useJournalStore.getState();
    expect(state.entries[0]).toMatchObject({
      id: entryId,
      date: '2026-06-15',
      matchup: 'Dorinthea vs Dash I/O',
      outcome: 'win',
      notes: 'Segurar Steelblade Supremacy para o turno decisivo.',
    });

    store.deleteMatchupEntry(entryId);
    expect(useJournalStore.getState().entries).toHaveLength(0);
  });
});
