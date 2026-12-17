import { CloudOff, ExternalLink, Info, Mail, Pencil, ShieldCheck, UserRound, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SUPPORT_EMAIL, SUPPORT_MAILTO } from '../../config/support';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { useAuthStore } from '../../stores/useAuthStore';
import { AccountInfoPanel } from './AccountInfoPanel';
import { AuthCredentialsForm } from './AuthCredentialsForm';

/**
 * Profile & account modal: always lets user edit table name; shows account info & password
 * controls when signed in, or guest-mode limits + sign-in form when logged out.
 */
export function AuthModal() {
  const isOpen = useAuthStore((state) => state.isAuthModalOpen);
  const setOpen = useAuthStore((state) => state.setAuthModalOpen);
  const user = useAuthStore((state) => state.user);
  const displayName = useAuthStore((state) => state.displayName);
  const setDisplayName = useAuthStore((state) => state.setDisplayName);
  const authError = useAuthStore((state) => state.authError);
  const authMessage = useAuthStore((state) => state.authMessage);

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
                  {user ? 'Sua Conta' : 'Perfil e Conta'}
                </h2>
                <p className="text-xs text-muted">
                  {user
                    ? 'Gerencie seu nome na mesa, sincronização e senha'
                    : 'Você pode usar sem conta ou entrar para salvar na nuvem'}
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
              <div className="relative mt-1.5">
                <input
                  id="profile-display-name"
                  type="text"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  placeholder="Ex.: Seu nome ou apelido"
                  className="min-h-11 w-full rounded-xl border border-cashmere/15 bg-obsidian/70 pr-9 pl-3 text-sm text-cashmere placeholder:text-muted"
                />
                <Pencil
                  className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-muted/70"
                  aria-hidden="true"
                />
              </div>
            </div>

            {user ? (
              <AccountInfoPanel />
            ) : (
              <>
                <section className="mt-4 flex items-start gap-2.5 rounded-2xl border border-cashmere/15 bg-obsidian/65 px-3.5 py-3 text-xs leading-relaxed text-muted">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <p>
                    <strong className="text-cashmere">Sem conta:</strong> tudo funciona offline neste
                    aparelho. <strong className="text-cashmere">Com conta:</strong> seus decks,
                    coleção e diário sincronizam na nuvem.
                  </p>
                </section>

                {isSupabaseConfigured ? (
                  <AuthCredentialsForm />
                ) : (
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-cashmere/10 bg-elevated/60 px-3 py-2.5 text-xs text-muted">
                    <CloudOff className="h-4 w-4 shrink-0 text-pitch-yellow" aria-hidden="true" />
                    <span>Sincronização em nuvem indisponível neste ambiente.</span>
                  </div>
                )}
              </>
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

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-cashmere/10 bg-obsidian/55 px-3 py-2.5 text-[11px] leading-relaxed text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-heal-teal" aria-hidden="true" />
              <div className="space-y-1.5">
                <p>
                  <strong className="text-cashmere">Privacidade e LGPD:</strong> não temos acesso à
                  sua senha nem aos dados da sua conta Google (login via Supabase Auth). Salvamos
                  apenas seu ID, nome na mesa e seus decks/anotações de forma isolada.{' '}
                  <a
                    href="/privacidade.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-gold underline-offset-2 hover:underline"
                  >
                    <span>Política de Privacidade</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </p>
                <p className="flex flex-wrap items-center gap-1">
                  <Mail className="h-3 w-3 shrink-0 text-gold" aria-hidden="true" />
                  <span>Suporte e exclusão de dados:</span>
                  <a
                    href={SUPPORT_MAILTO}
                    className="font-semibold text-gold underline-offset-2 hover:underline"
                  >
                    {SUPPORT_EMAIL}
                  </a>
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
