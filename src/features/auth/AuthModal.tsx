import { CloudOff, LogOut, RefreshCw, ShieldCheck, UserRound, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { useAuthStore } from '../../stores/useAuthStore';
import { triggerHaptic } from '../../utils/haptics';
import { AuthCredentialsForm } from './AuthCredentialsForm';

/**
 * Optional authentication, guest display name, and Supabase cloud sync modal.
 */
export function AuthModal() {
  const isOpen = useAuthStore((state) => state.isAuthModalOpen);
  const setOpen = useAuthStore((state) => state.setAuthModalOpen);
  const user = useAuthStore((state) => state.user);
  const displayName = useAuthStore((state) => state.displayName);
  const setDisplayName = useAuthStore((state) => state.setDisplayName);
  const syncStatus = useAuthStore((state) => state.syncStatus);
  const authError = useAuthStore((state) => state.authError);
  const authMessage = useAuthStore((state) => state.authMessage);
  const signOut = useAuthStore((state) => state.signOut);
  const syncNow = useAuthStore((state) => state.syncNow);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 10 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-gold/40 bg-slate p-5 shadow-jewel"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 id="auth-modal-title" className="font-serif text-2xl font-bold text-cashmere">
                  Conta e Perfil
                </h2>
                <p className="text-xs text-muted">
                  Salve seus decks, coleção e diário com segurança por usuário
                </p>
              </div>
              <button
                type="button"
                aria-label="Fechar janela de conta"
                onClick={() => setOpen(false)}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-cashmere/10 bg-elevated text-muted hover:text-cashmere touch-manipulation"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4">
              <label
                htmlFor="profile-display-name"
                className="flex items-center gap-1.5 text-xs font-semibold text-muted uppercase"
              >
                <UserRound className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>Seu nome na mesa</span>
              </label>
              <input
                id="profile-display-name"
                type="text"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Ex.: Seu nome ou apelido"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-cashmere/15 bg-obsidian/70 px-3 text-sm text-cashmere placeholder:text-muted"
              />
            </div>

            {!isSupabaseConfigured ? (
              <div className="mt-4 rounded-2xl border border-cashmere/15 bg-obsidian/65 p-4 text-xs leading-relaxed text-muted">
                <div className="flex items-center gap-2 font-semibold text-cashmere">
                  <CloudOff className="h-4 w-4 text-pitch-yellow" aria-hidden="true" />
                  <span>Modo Local Offline Ativo</span>
                </div>
                <p className="mt-1.5">
                  Todos os seus decks, cartas da coleção e anotações já ficam salvos neste
                  aparelho. Assim que as chaves do Supabase forem vinculadas, o login e a
                  sincronização em nuvem ficam disponíveis aqui automaticamente.
                </p>
              </div>
            ) : user ? (
              <div className="mt-4 space-y-3 rounded-2xl border border-gold/25 bg-obsidian/65 p-4">
                <div className="flex items-center gap-2 text-xs text-heal-teal">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Conectado com dados isolados por conta (RLS)</span>
                </div>
                <p className="truncate text-sm font-semibold text-cashmere">{user.email}</p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={syncStatus === 'syncing'}
                    onClick={() => {
                      triggerHaptic(15);
                      void syncNow();
                    }}
                    className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-gold/30 bg-thyme px-3 text-xs font-semibold text-cashmere hover:bg-thyme-hover disabled:opacity-50 touch-manipulation"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{syncStatus === 'syncing' ? 'Sincronizando...' : 'Sincronizar'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(15);
                      void signOut();
                    }}
                    className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-cashmere/15 bg-elevated px-3 text-xs font-semibold text-muted hover:text-pitch-red touch-manipulation"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sair</span>
                  </button>
                </div>
              </div>
            ) : (
              <AuthCredentialsForm />
            )}

            {authError && (
              <p role="alert" className="mt-3 text-xs text-pitch-red">
                {authError}
              </p>
            )}
            {authMessage && (
              <p role="status" className="mt-3 text-xs text-heal-teal">
                {authMessage}
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
