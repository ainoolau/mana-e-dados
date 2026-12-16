import { normalizeAppTheme, useAppStore } from '../stores/useAppStore';
import { useCollectionStore } from '../stores/useCollectionStore';
import { useDeckStore } from '../stores/useDeckStore';
import { useJournalStore } from '../stores/useJournalStore';
import type { CollectionItem, FabCard, FabDeck } from '../types/fab';
import type { MatchupEntry, MatchupOutcome, OpponentProfile } from '../types/journal';
import { supabase } from './supabaseClient';

export interface CloudProfileData {
  displayName: string;
  isVip: boolean;
  theme: string;
}

interface RemoteDeckRow {
  id: string;
  payload: FabDeck;
}

interface RemoteCollectionRow {
  card_key: string;
  owned_quantity: number;
  card_payload: FabCard;
  updated_at: string;
}

interface RemoteOpponentRow {
  id: string;
  name: string;
  main_hero: string | null;
  general_notes: string;
  accent_color: string;
  created_at: string;
}

interface RemoteMatchupRow {
  id: string;
  opponent_id: string;
  match_date: string;
  matchup: string;
  outcome: MatchupOutcome;
  notes: string;
  created_at: string;
}

function assertNoSupabaseError(error: { message: string } | null, context: string): void {
  if (error) {
    throw new Error(`Falha na sincronização (${context}): ${error.message}`);
  }
}

/**
 * Pulls authenticated user's profile and collections/decks/journal from Supabase
 * and merges safely with local offline data.
 */
export async function pullUserCloudState(userId: string): Promise<CloudProfileData | null> {
  if (!supabase) return null;

  const [profileRes, decksRes, collectionRes, opponentsRes, matchupsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('display_name, is_vip, theme')
      .eq('id', userId)
      .maybeSingle(),
    supabase.from('decks').select('id, payload').eq('user_id', userId),
    supabase
      .from('collection_items')
      .select('card_key, owned_quantity, card_payload, updated_at')
      .eq('user_id', userId),
    supabase
      .from('opponents')
      .select('id, name, main_hero, general_notes, accent_color, created_at')
      .eq('user_id', userId),
    supabase
      .from('matchup_entries')
      .select('id, opponent_id, match_date, matchup, outcome, notes, created_at')
      .eq('user_id', userId),
  ]);

  assertNoSupabaseError(profileRes.error, 'perfil');
  assertNoSupabaseError(decksRes.error, 'decks');
  assertNoSupabaseError(collectionRes.error, 'coleção');
  assertNoSupabaseError(opponentsRes.error, 'oponentes');
  assertNoSupabaseError(matchupsRes.error, 'matchups');

  if (decksRes.data && decksRes.data.length > 0) {
    const localDecks = useDeckStore.getState().decks;
    const byId = new Map<string, FabDeck>();
    for (const deck of localDecks) byId.set(deck.id, deck);
    for (const row of decksRes.data as RemoteDeckRow[]) {
      if (row.payload?.id) {
        byId.set(row.payload.id, { ...row.payload, sideboard: row.payload.sideboard ?? [] });
      }
    }
    const mergedDecks = Array.from(byId.values());
    useDeckStore.setState({
      decks: mergedDecks,
      activeDeckId: useDeckStore.getState().activeDeckId ?? mergedDecks[0]?.id ?? null,
    });
  }

  if (collectionRes.data && collectionRes.data.length > 0) {
    const merged: Record<string, CollectionItem> = { ...useCollectionStore.getState().items };
    for (const row of collectionRes.data as RemoteCollectionRow[]) {
      if (row.owned_quantity > 0 && row.card_payload) {
        merged[row.card_key] = {
          card: row.card_payload,
          ownedQuantity: row.owned_quantity,
          updatedAt: row.updated_at,
        };
      }
    }
    useCollectionStore.setState({ items: merged });
  }

  if (opponentsRes.data && opponentsRes.data.length > 0) {
    const byId = new Map<string, OpponentProfile>();
    for (const opp of useJournalStore.getState().opponents) byId.set(opp.id, opp);
    for (const row of opponentsRes.data as RemoteOpponentRow[]) {
      byId.set(row.id, {
        id: row.id,
        name: row.name,
        mainHero: row.main_hero ?? undefined,
        generalNotes: row.general_notes,
        accentColor: row.accent_color,
        createdAt: row.created_at,
      });
    }
    useJournalStore.setState({ opponents: Array.from(byId.values()) });
  }

  if (matchupsRes.data && matchupsRes.data.length > 0) {
    const byId = new Map<string, MatchupEntry>();
    for (const entry of useJournalStore.getState().entries) byId.set(entry.id, entry);
    for (const row of matchupsRes.data as RemoteMatchupRow[]) {
      byId.set(row.id, {
        id: row.id,
        opponentId: row.opponent_id,
        date: row.match_date,
        matchup: row.matchup,
        outcome: row.outcome,
        notes: row.notes,
        createdAt: row.created_at,
      });
    }
    useJournalStore.setState({ entries: Array.from(byId.values()) });
  }

  const profile = profileRes.data as {
    display_name?: string;
    is_vip?: boolean;
    theme?: string;
  } | null;

  if (profile?.theme) {
    useAppStore.getState().setTheme(normalizeAppTheme(profile.theme));
  }

  return {
    displayName: profile?.display_name ?? '',
    isVip: profile?.is_vip === true,
    theme: profile?.theme ?? useAppStore.getState().theme,
  };
}

/**
 * Upserts local decks, collection, journal, and profile preferences to Supabase under RLS,
 * verifying errors so failures are surfaced instead of silently ignored.
 */
export async function pushUserCloudState(userId: string, displayName: string): Promise<void> {
  if (!supabase) return;

  const now = new Date().toISOString();
  const theme = useAppStore.getState().theme;
  const decks = useDeckStore.getState().decks;
  const collectionItems = useCollectionStore.getState().items;
  const { opponents, entries } = useJournalStore.getState();

  const profileUpdate = await supabase
    .from('profiles')
    .update({ display_name: displayName, theme, updated_at: now })
    .eq('id', userId);
  assertNoSupabaseError(profileUpdate.error, 'perfil');

  if (decks.length > 0) {
    const decksRes = await supabase.from('decks').upsert(
      decks.map((deck) => ({
        id: deck.id,
        user_id: userId,
        name: deck.name,
        format: deck.format,
        payload: deck,
        updated_at: deck.updatedAt || now,
      })),
    );
    assertNoSupabaseError(decksRes.error, 'decks');
  }

  const collectionRows = Object.entries(collectionItems).map(([cardKey, item]) => ({
    card_key: cardKey,
    user_id: userId,
    owned_quantity: item.ownedQuantity,
    card_payload: item.card,
    updated_at: item.updatedAt || now,
  }));
  if (collectionRows.length > 0) {
    const collectionRes = await supabase.from('collection_items').upsert(collectionRows);
    assertNoSupabaseError(collectionRes.error, 'coleção');
  }

  if (opponents.length > 0) {
    const opponentsRes = await supabase.from('opponents').upsert(
      opponents.map((opp) => ({
        id: opp.id,
        user_id: userId,
        name: opp.name,
        main_hero: opp.mainHero ?? null,
        general_notes: opp.generalNotes,
        accent_color: opp.accentColor,
        created_at: opp.createdAt,
        updated_at: now,
      })),
    );
    assertNoSupabaseError(opponentsRes.error, 'oponentes');
  }

  if (entries.length > 0) {
    const entriesRes = await supabase.from('matchup_entries').upsert(
      entries.map((entry) => ({
        id: entry.id,
        user_id: userId,
        opponent_id: entry.opponentId,
        match_date: entry.date,
        matchup: entry.matchup,
        outcome: entry.outcome,
        notes: entry.notes,
        created_at: entry.createdAt,
        updated_at: now,
      })),
    );
    assertNoSupabaseError(entriesRes.error, 'matchups');
  }
}

/**
 * Deletes a single owned row from Supabase under RLS when the user removes it locally.
 */
export async function deleteRemoteRecord(
  table: 'decks' | 'collection_items' | 'opponents' | 'matchup_entries',
  keyColumn: 'id' | 'card_key',
  keyValue: string,
): Promise<void> {
  if (!supabase || !keyValue) return;
  try {
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user?.id;
    if (!userId) return;
    await supabase.from(table).delete().eq('user_id', userId).eq(keyColumn, keyValue);
  } catch {
    // Ignore offline deletion failures so local UX stays instant.
  }
}
