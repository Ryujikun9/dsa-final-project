import { useState, type FormEvent } from 'react';
import { describeApiError } from '../../../../services/api';
import { login } from '../../../../services/auth';

const inputClass =
  'w-full rounded-lg border border-field-border bg-field-fill px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none';

/**
 * Sign-in form shown inside the Demographics "Edit records" tab. Signing in reveals the
 * editor in place; nothing else in the app needs a sign-in.
 */
export function AdminSignIn({ expired }: { expired: boolean }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter your username and password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await login(username.trim(), password);
      // The session store updates and the editor replaces this form.
    } catch (err) {
      setError(describeApiError(err));
      setPassword('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="tabpanel" className="flex flex-1 items-center justify-center px-6 pb-4">
      <form onSubmit={submit} noValidate className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h3 className="text-base font-bold text-navy">Admin sign-in</h3>
        <p className="mt-1 text-xs text-muted">Sign in to edit the population records.</p>

        {expired && !error && (
          <p className="mt-4 rounded-lg bg-alert-bg px-3 py-2 text-xs text-alert-title">Your session ended. Please sign in again.</p>
        )}
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}

        <label className="mt-4 block text-xs font-semibold text-ink-soft">
          Username
          <input
            className={`${inputClass} mt-1.5`}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoFocus
          />
        </label>

        <label className="mt-4 block text-xs font-semibold text-ink-soft">
          Password
          <input
            className={`${inputClass} mt-1.5`}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-lg bg-navy py-2.5 text-sm font-semibold text-white shadow-sm transition-[filter] hover:brightness-125 disabled:opacity-60"
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
