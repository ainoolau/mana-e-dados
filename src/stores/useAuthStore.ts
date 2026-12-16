import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { pullUserCloudState, pushUserCloudState } from '../services/cloudSync';
import { supabase } from '../services/supabaseClient';

export interface AuthUserSummary {
  id: string;
  email: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

export interface AuthState {
  user: AuthUserSummary | null;
  displayName: string;
  isCloudVip: boolean;
  localVipUnlocked: boolean;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  authError: string | null;
  authMessage: string | null;
  isAuthModalOpen: boolean;

  setDisplayName: (name: string) => void;
  unlockLocalVip: () => void;
  setAuthModalOpen: (isOpen: boolean) => void;
  clearAuthFeedback: () => void;
  initAuth: () => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<boolean>;
  signUpWithPassword: (email: string, password: string, displayName: string) => Promise<boolean>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
}

export const AUTH_STORAGE_KEY = 'grimorio-fab-profile-v1';

/**
 * Manages optional Supabase authentication, local guest profile name, VIP status, and cloud sync.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      displayName: '',
      isCloudVip: false,
      localVipUnlocked: false,
      syncStatus: 'idle',
      lastSyncedAt: null,
      authError: null,
      authMessage: null,
      isAuthModalOpen: false,

      setDisplayName: (name) => set({ displayName: name.slice(0, 32) }),
      unlockLocalVip: () => set({ localVipUnlocked: true }),
      setAuthModalOpen: (isOpen) =>
        set({ isAuthModalOpen: isOpen, authError: null, authMessage: null }),
      clearAuthFeedback: () => set({ authError: null, authMessage: null }),

      initAuth: async () => {
        if (!supabase) return;
        const { data } = await supabase.auth.getSession();
        const sessionUser = data.session?.user;
        if (sessionUser?.id && sessionUser.email) {
          set({ user: { id: sessionUser.id, email: sessionUser.email } });
          await get().syncNow();
        }
      },

      signInWithPassword: async (email, password) => {
        if (!supabase) {
          set({ authError: 'Sincronização em nuvem ainda não configurada.' });
          return false;
        }
        set({ authError: null, authMessage: null });
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error || !data.user?.email) {
          set({ authError: error?.message ?? 'Não foi possível entrar.' });
          return false;
        }
        set({ user: { id: data.user.id, email: data.user.email } });
        await get().syncNow();
        return true;
      },

      signUpWithPassword: async (email, password, displayName) => {
        if (!supabase) {
          set({ authError: 'Sincronização em nuvem ainda não configurada.' });
          return false;
        }
        set({ authError: null, authMessage: null });
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: displayName.trim() } },
        });
        if (error) {
          set({ authError: error.message });
          return false;
        }
        if (displayName.trim()) {
          set({ displayName: displayName.trim() });
        }
        if (data.session?.user?.email) {
          set({ user: { id: data.session.user.id, email: data.session.user.email } });
          await get().syncNow();
        } else {
          set({ authMessage: 'Conta criada! Confira seu e-mail para confirmar o acesso.' });
        }
        return true;
      },

      signInWithGoogle: async () => {
        if (!supabase) {
          set({ authError: 'Sincronização em nuvem ainda não configurada.' });
          return;
        }
        set({ authError: null });
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: window.location.origin },
        });
        if (error) set({ authError: error.message });
      },

      signOut: async () => {
        if (supabase) {
          await supabase.auth.signOut();
        }
        set({
          user: null,
          isCloudVip: false,
          syncStatus: 'idle',
          authMessage: 'Sessão encerrada. Seus dados continuam salvos neste aparelho.',
        });
      },

      syncNow: async () => {
        const currentUser = get().user;
        if (!supabase || !currentUser) return;
        set({ syncStatus: 'syncing', authError: null });
        try {
          const remoteProfile = await pullUserCloudState(currentUser.id);
          const resolvedName = get().displayName.trim() || remoteProfile?.displayName || '';
          await pushUserCloudState(currentUser.id, resolvedName);
          set({
            displayName: resolvedName,
            isCloudVip: remoteProfile?.isVip === true,
            syncStatus: 'synced',
            lastSyncedAt: new Date().toISOString(),
          });
        } catch {
          set({
            syncStatus: 'error',
            authError: 'Não foi possível sincronizar agora. Tudo segue salvo localmente.',
          });
        }
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        displayName: state.displayName,
        localVipUnlocked: state.localVipUnlocked,
      }),
    },
  ),
);
