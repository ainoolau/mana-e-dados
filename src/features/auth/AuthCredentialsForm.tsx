import { Cloud } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useAuthStore } from '../../stores/useAuthStore';

const isGoogleAuthEnabled =
  (import.meta.env.VITE_ENABLE_GOOGLE_AUTH as string | undefined)?.trim().toLowerCase() === 'true';

/**
 * Email/password (and optional Google OAuth when enabled) form backed by Supabase Auth.
 */
export function AuthCredentialsForm() {
  const displayName = useAuthStore((state) => state.displayName);
  const signInWithPassword = useAuthStore((state) => state.signInWithPassword);
  const signUpWithPassword = useAuthStore((state) => state.signUpWithPassword);
  const signInWithGoogle = useAuthStore((state) => state.signInWithGoogle);

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || password.length < 6) return;
    setBusy(true);
    try {
      const ok =
        mode === 'login'
          ? await signInWithPassword(email.trim(), password)
          : await signUpWithPassword(email.trim(), password, displayName);
      if (ok && mode === 'login') {
        setPassword('');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3">
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-obsidian/60 p-1">
        <button
          type="button"
          onClick={() => setMode('login')}
          className={`min-h-10 rounded-lg text-xs font-semibold touch-manipulation ${
            mode === 'login' ? 'bg-elevated text-gold' : 'text-muted'
          }`}
        >
          Entrar
        </button>
        <button
          type="button"
          onClick={() => setMode('signup')}
          className={`min-h-10 rounded-lg text-xs font-semibold touch-manipulation ${
            mode === 'signup' ? 'bg-elevated text-gold' : 'text-muted'
          }`}
        >
          Criar Conta
        </button>
      </div>

      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Seu e-mail"
        className="min-h-11 w-full rounded-xl border border-cashmere/15 bg-obsidian/70 px-3 text-sm text-cashmere placeholder:text-muted"
      />
      <input
        type="password"
        required
        minLength={6}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Senha (mínimo 6 caracteres)"
        className="min-h-11 w-full rounded-xl border border-cashmere/15 bg-obsidian/70 px-3 text-sm text-cashmere placeholder:text-muted"
      />

      <button
        type="submit"
        disabled={busy}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-gold/30 bg-thyme text-sm font-semibold text-cashmere hover:bg-thyme-hover disabled:opacity-50 touch-manipulation"
      >
        <Cloud className="h-4 w-4 text-gold" aria-hidden="true" />
        <span>
          {busy ? 'Aguarde...' : mode === 'login' ? 'Entrar e Sincronizar' : 'Criar Conta Grátis'}
        </span>
      </button>

      {isGoogleAuthEnabled && (
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          className="flex min-h-11 w-full items-center justify-center rounded-xl border border-cashmere/15 bg-elevated text-xs font-semibold text-cashmere hover:border-gold/40 touch-manipulation"
        >
          Continuar com Google
        </button>
      )}
    </form>
  );
}
