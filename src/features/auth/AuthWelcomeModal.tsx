import { CheckCircle2, MailCheck, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuthStore } from '../../stores/useAuthStore';
import { triggerHaptic } from '../../utils/haptics';

/**
 * Boutique confirmation modal shown after sign-up, email verification callback, or sign-in.
 */
export function AuthWelcomeModal() {
  const notice = useAuthStore((state) => state.authNotice);
  const dismiss = useAuthStore((state) => state.dismissAuthNotice);

  const isVerifyEmail = notice?.kind === 'verify-email';

  return (
    <AnimatePresence>
      {notice && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-welcome-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={dismiss}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 14 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl border border-gold/40 bg-slate p-6 text-center shadow-jewel"
          >
            <button
              type="button"
              aria-label="Fechar aviso"
              onClick={() => {
                triggerHaptic(15);
                dismiss();
              }}
              className="absolute top-4 right-4 flex min-h-10 min-w-10 items-center justify-center rounded-full border border-cashmere/10 bg-elevated text-muted hover:text-cashmere touch-manipulation"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/35 bg-elevated text-gold shadow-tactile">
              {isVerifyEmail ? (
                <MailCheck className="h-7 w-7 text-gold" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-7 w-7 text-heal-teal" aria-hidden="true" />
              )}
            </div>

            <h2
              id="auth-welcome-title"
              className="mt-4 font-serif text-xl font-bold leading-snug text-cashmere"
            >
              {notice.title}
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-muted">{notice.description}</p>

            {notice.email && (
              <p className="mt-3 truncate rounded-xl border border-cashmere/15 bg-obsidian/70 px-3 py-2 text-xs font-semibold text-gold">
                {notice.email}
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                triggerHaptic(15);
                dismiss();
              }}
              className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-gold/35 bg-thyme text-sm font-semibold text-cashmere transition-colors hover:bg-thyme-hover touch-manipulation"
            >
              <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>{isVerifyEmail ? 'Entendi, vou conferir meu e-mail' : 'Entrar no Grimório'}</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
