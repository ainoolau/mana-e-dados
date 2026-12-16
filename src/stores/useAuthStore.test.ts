import { beforeEach, describe, expect, it } from 'vitest';
import { AUTH_STORAGE_KEY, useAuthStore } from './useAuthStore';

describe('useAuthStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({
      user: null,
      displayName: '',
      isCloudVip: false,
      localVipUnlocked: false,
      syncStatus: 'idle',
      lastSyncedAt: null,
      authError: null,
      authMessage: null,
      isAuthModalOpen: false,
    });
  });

  it('starts in neutral guest mode and persists displayName and localVipUnlocked', () => {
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
});
