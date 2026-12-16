import { KeyRound, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { triggerHaptic } from '../../utils/haptics';

/**
 * Signed-in account panel displaying account details, manual sync, password update, and sign-out.
 */
export function AccountInfoPanel() {
  const user = useAuthStore((state) => state.user);
  const syncStatus = useAuthStore((state) => state.syncStatus);
  const lastSyncedAt = useAuthStore((state) => state.lastSyncedAt);
  const syncNow = useAuthStore((state) => state.syncNow);
  const updatePassword = useAuthStore((state) => state.updatePassword);
  const signOut = useAuthStore((state) => state.signOut);

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  if (!user) return null;

  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    : null;

  const handleChangePassword = async (event: FormEvent) => {
    event.preventDefault();
    setLocalError(null);
    if (newPassword.length < 6) {
      setLocalError('A nova senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setLocalError('As senhas digitadas não conferem.');
      return;
    }
    setSavingPassword(true);
    try {
      const ok = await updatePassword(newPassword);
      if (ok) {
        setNewPassword('');
        setConfirmPassword('');
        setShowPasswordForm(false);
      }
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mt-4 space-y-3 rounded-2xl border border-gold/25 bg-obsidian/65 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-heal-teal">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Conta conectada</span>
        </div>
        {formattedSyncTime && (
          <span className="text-[11px] text-muted tabular-nums">
            Sincronizado às {formattedSyncTime}
          </span>
        )}
      </div>

      <div className="rounded-xl border border-cashmere/10 bg-slate/70 px-3 py-2">
        <p className="text-[11px] text-muted">E-mail da conta</p>
        <p className="truncate text-sm font-semibold text-cashmere">{user.email}</p>
      </div>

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
          <span>{syncStatus === 'syncing' ? 'Sincronizando...' : 'Salvar e Sincronizar'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(15);
            setShowPasswordForm((prev) => !prev);
            setLocalError(null);
          }}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-cashmere/15 bg-elevated px-3 text-xs font-semibold text-cashmere hover:border-gold/40 touch-manipulation"
        >
          <KeyRound className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          <span>Senha</span>
        </button>
      </div>

      {showPasswordForm && (
        <form
          onSubmit={handleChangePassword}
          className="space-y-2 rounded-xl border border-cashmere/10 bg-slate/80 p-3"
        >
          <p className="text-xs font-semibold text-cashmere">Alterar senha da conta</p>
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Nova senha (mínimo 6 caracteres)"
            className="min-h-11 w-full rounded-xl border border-cashmere/15 bg-obsidian/70 px-3 text-sm text-cashmere placeholder:text-muted"
          />
          <input
            type="password"
            required
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirmar nova senha"
            className="min-h-11 w-full rounded-xl border border-cashmere/15 bg-obsidian/70 px-3 text-sm text-cashmere placeholder:text-muted"
          />
          {localError && <p className="text-xs text-pitch-red">{localError}</p>}
          <button
            type="submit"
            disabled={savingPassword}
            className="min-h-11 w-full rounded-xl border border-gold/30 bg-thyme text-xs font-semibold text-cashmere hover:bg-thyme-hover disabled:opacity-50 touch-manipulation"
          >
            {savingPassword ? 'Atualizando...' : 'Confirmar nova senha'}
          </button>
        </form>
      )}

      <button
        type="button"
        onClick={() => {
          triggerHaptic(15);
          void signOut();
        }}
        className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-pitch-red/25 bg-pitch-red/10 px-3 text-xs font-semibold text-pitch-red hover:bg-pitch-red/20 touch-manipulation"
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Sair da conta</span>
      </button>
    </div>
  );
}
