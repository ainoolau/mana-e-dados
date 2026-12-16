import { beforeEach, describe, expect, it } from 'vitest';
import { AUTH_STORAGE_KEY, useAuthStore } from './useAuthStore';
import { useDeckStore } from './useDeckStore';

describe('useAuthStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useDeckStore.setState({ decks: [], activeDeckId: null });
    useAuthStore.setState({
      user: null,
      displayName: '',
      isCloudVip: false,
      localVipUnlocked: false,
      lastSyncedUserId: null,
      syncStatus: 'idle',
      lastSyncedAt: null,
      authError: null,
      authMessage: null,
      authNotice: null,
      isAuthModalOpen: false,
    });
  });

  it('starts in neutral guest mode and persists displayName, localVipUnlocked, and lastSyncedUserId', () => {
    const store = useAuthStore.getState();
    expect(store.localVipUnlocked).toBe(false);
    expect(store.isCloudVip).toBe(false);

    store.setDisplayName('Marina');
    store.unlockLocalVip();

    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw as string) as { state: Record<string, unknown> };
    expect(parsed.state).toEqual({
      displayName: 'Marina',
      localVipUnlocked: true,
      lastSyncedUserId: null,
    });
  });

  it('returns friendly error when attempting cloud sign-in without Supabase configured', async () => {
    const ok = await useAuthStore.getState().signInWithPassword('a@b.com', '123456');
    expect(ok).toBe(false);
    expect(useAuthStore.getState().authError).toContain('não configurada');
  });

  it('rejects password updates when logged out', async () => {
    const ok = await useAuthStore.getState().updatePassword('novaSenha123');
    expect(ok).toBe(false);
    expect(useAuthStore.getState().authError).toContain('Entre na sua conta');
  });

  it('resets local user data to Estado 0 when signing out', async () => {
    useDeckStore.getState().createDeck('Deck de Teste', 'cc');
    useAuthStore.setState({
      displayName: 'Tester',
      isAuthModalOpen: true,
      lastSyncedUserId: 'user-123',
    });

    await useAuthStore.getState().signOut();

    expect(useDeckStore.getState().decks).toEqual([]);
    expect(useAuthStore.getState().displayName).toBe('');
    expect(useAuthStore.getState().lastSyncedUserId).toBeNull();
    expect(useAuthStore.getState().isAuthModalOpen).toBe(false);
  });

  it('dismisses auth welcome notices cleanly', () => {
    useAuthStore.setState({
      authNotice: {
        kind: 'confirmed',
        title: 'Tudo certo! Você está logado no Grimório.',
        description: 'Acesso confirmado.',
      },
    });

    useAuthStore.getState().dismissAuthNotice();
    expect(useAuthStore.getState().authNotice).toBeNull();
  });
});
