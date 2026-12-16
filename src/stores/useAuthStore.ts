import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { pullUserCloudState, pushUserCloudState } from '../services/cloudSync';
import { supabase } from '../services/supabaseClient';
import { resetLocalUserData } from '../utils/storageReset';

export interface AuthUserSummary {
  id: string;
  email: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

export interface AuthNotice {
  kind: 'confirmed' | 'signed-in' | 'verify-email';
  title: string;
  description: string;
  email?: string;
}

export interface AuthState {
  user: AuthUserSummary | null;
  displayName: string;
  isCloudVip: boolean;
  localVipUnlocked: boolean;
  lastSyncedUserId: string | null;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  authError: string | null;
  authMessage: string | null;
  authNotice: AuthNotice | null;
  isAuthModalOpen: boolean;

  setDisplayName: (name: string) => void;
  unlockLocalVip: () => void;
  setAuthModalOpen: (isOpen: boolean) => void;
  clearAuthFeedback: () => void;
  dismissAuthNotice: () => void;
  initAuth: () => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<boolean>;
  signUpWithPassword: (email: string, password: string, displayName: string) => Promise<boolean>;
  updatePassword: (newPassword: string) => Promise<boolean>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
}

export const AUTH_STORAGE_KEY = 'grimorio-fab-profile-v1';
const AUTH_CONFIRMED_QUERY_PARAM = 'auth_confirmed';
let authListenerBound = false;
let pendingCallbackWelcome = false;

function hasAuthCallbackInUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const search = new URLSearchParams(window.location.search);
  const hash = window.location.hash.toLowerCase();
  return (
    search.get(AUTH_CONFIRMED_QUERY_PARAM) === '1' ||
    search.has('code') ||
    hash.includes('access_token=') ||
    hash.includes('type=signup') ||
    hash.includes('type=magiclink')
  );
}

function cleanAuthCallbackUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    const cleaned = new URL(window.location.href);
    cleaned.searchParams.delete(AUTH_CONFIRMED_QUERY_PARAM);
    cleaned.searchParams.delete('code');
    const hashLower = cleaned.hash.toLowerCase();
    const shouldClearHash =
      hashLower.includes('access_token=') ||
      hashLower.includes('refresh_token=') ||
      hashLower.includes('type=signup') ||
      hashLower.includes('type=magiclink');
    const nextUrl = cleaned.pathname + cleaned.search + (shouldClearHash ? '' : cleaned.hash);
    window.history.replaceState({}, '', nextUrl);
  } catch {
    // Ignore history replacement errors in non-browser environments.
  }
}

function buildAuthRedirectUrl(): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}/?${AUTH_CONFIRMED_QUERY_PARAM}=1`;
}

/**
 * Manages optional Supabase authentication, guest profile name, password changes, VIP status, and cloud sync.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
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

      setDisplayName: (name) => set({ displayName: name.slice(0, 32) }),
      unlockLocalVip: () => set({ localVipUnlocked: true }),
      setAuthModalOpen: (isOpen) =>
        set({ isAuthModalOpen: isOpen, authError: null, authMessage: null }),
      clearAuthFeedback: () => set({ authError: null, authMessage: null }),
      dismissAuthNotice: () => set({ authNotice: null }),

      initAuth: async () => {
        if (!supabase) return;

        if (hasAuthCallbackInUrl()) {
          pendingCallbackWelcome = true;
        }

        const showConfirmedWelcomeIfPending = (email: string) => {
          if (!pendingCallbackWelcome) return;
          pendingCallbackWelcome = false;
          cleanAuthCallbackUrl();
          set({
            isAuthModalOpen: false,
            authError: null,
            authMessage: null,
            authNotice: {
              kind: 'confirmed',
              title: 'Tudo certo! Você está logado no Grimório.',
              description:
                'Seu acesso foi confirmado com sucesso. Seus decks, coleção e diário agora sincronizam automaticamente na nuvem.',
              email,
            },
          });
        };

        if (!authListenerBound) {
          authListenerBound = true;
          supabase.auth.onAuthStateChange((_event, session) => {
            const nextUser = session?.user;
            if (nextUser?.id && nextUser.email) {
              const prevId = get().user?.id;
              set({ user: { id: nextUser.id, email: nextUser.email } });
              showConfirmedWelcomeIfPending(nextUser.email);
              if (prevId !== nextUser.id) {
                void get().syncNow();
              }
            } else {
              set({ user: null, isCloudVip: false, syncStatus: 'idle' });
            }
          });
        }

        const { data } = await supabase.auth.getSession();
        const sessionUser = data.session?.user;
        if (sessionUser?.id && sessionUser.email) {
          set({ user: { id: sessionUser.id, email: sessionUser.email } });
          showConfirmedWelcomeIfPending(sessionUser.email);
          await get().syncNow();
        } else if (pendingCallbackWelcome) {
          cleanAuthCallbackUrl();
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
        set({
          user: { id: data.user.id, email: data.user.email },
          isAuthModalOpen: false,
          authNotice: {
            kind: 'signed-in',
            title: 'Tudo certo! Você está logado no Grimório.',
            description: 'Seus decks, coleção e diário estão sincronizados na nuvem.',
            email: data.user.email,
          },
        });
        await get().syncNow();
        return true;
      },

      signUpWithPassword: async (email, password, displayName) => {
        if (!supabase) {
          set({ authError: 'Sincronização em nuvem ainda não configurada.' });
          return false;
        }
        set({ authError: null, authMessage: null });
        const redirectTo = buildAuthRedirectUrl();
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            ...(redirectTo ? { emailRedirectTo: redirectTo } : {}),
            data: { full_name: displayName.trim() },
          },
        });
        if (error) {
          set({ authError: error.message });
          return false;
        }
        if (displayName.trim()) {
          set({ displayName: displayName.trim() });
        }
        if (data.session?.user?.email) {
          set({
            user: { id: data.session.user.id, email: data.session.user.email },
            isAuthModalOpen: false,
            authNotice: {
              kind: 'confirmed',
              title: 'Tudo certo! Você está logado no Grimório.',
              description:
                'Sua conta foi criada e seus decks, coleção e diário já sincronizam na nuvem.',
              email: data.session.user.email,
            },
          });
          await get().syncNow();
        } else {
          set({
            isAuthModalOpen: false,
            authMessage: null,
            authNotice: {
              kind: 'verify-email',
              title: 'Conta criada! Confirme seu e-mail',
              description:
                'Enviamos um link de confirmação para a sua caixa de entrada. Clique nele para ativar sua conta e entrar automaticamente no Grimório.',
              email,
            },
          });
        }
        return true;
      },

      updatePassword: async (newPassword) => {
        if (!supabase || !get().user) {
          set({ authError: 'Entre na sua conta para alterar a senha.' });
          return false;
        }
        if (newPassword.length < 6) {
          set({ authError: 'A nova senha precisa ter pelo menos 6 caracteres.' });
          return false;
        }
        set({ authError: null, authMessage: null });
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) {
          set({ authError: error.message });
          return false;
        }
        set({ authMessage: 'Senha atualizada com sucesso!' });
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
          options: { redirectTo: buildAuthRedirectUrl() || window.location.origin },
        });
        if (error) set({ authError: error.message });
      },

      signOut: async () => {
        if (supabase) {
          await supabase.auth.signOut();
        }
        resetLocalUserData();
        set({
          user: null,
          displayName: '',
          isCloudVip: false,
          lastSyncedUserId: null,
          syncStatus: 'idle',
          lastSyncedAt: null,
          isAuthModalOpen: false,
          authError: null,
          authMessage: null,
        });
      },

      syncNow: async () => {
        const currentUser = get().user;
        if (!supabase || !currentUser) return;

        // Prevent cross-account data bleed if switching from a previously synced account.
        const previousUserId = get().lastSyncedUserId;
        if (previousUserId && previousUserId !== currentUser.id) {
          resetLocalUserData();
          set({ displayName: '' });
        }

        set({ syncStatus: 'syncing', authError: null });
        try {
          const remoteProfile = await pullUserCloudState(currentUser.id);
          const resolvedName = get().displayName.trim() || remoteProfile?.displayName || '';
          await pushUserCloudState(currentUser.id, resolvedName);
          set({
            displayName: resolvedName,
            isCloudVip: remoteProfile?.isVip === true,
            lastSyncedUserId: currentUser.id,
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
        lastSyncedUserId: state.lastSyncedUserId,
      }),
    },
  ),
);
