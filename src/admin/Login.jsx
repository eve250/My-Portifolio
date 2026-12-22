import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, LogIn } from 'lucide-react';
import { login } from '../lib/api';
import { BTN_PRIMARY, CARD, INPUT, LABEL, Notice } from './ui.jsx';

export default function Login({ onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const me = await login(username.trim(), password);
      if (!me.is_staff) {
        setError('This account does not have admin access.');
        return;
      }
      onSuccess(me);
    } catch (err) {
      setError(
        err.status === 401
          ? 'Wrong username or password.'
          : err.message || 'Could not sign in.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-[400px]">
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-muted transition hover:text-primary"
        >
          <ArrowLeft size={13} /> Back to site
        </Link>

        <div className={CARD}>
          <div className="brand-grad mb-4 flex h-11 w-11 items-center justify-center rounded-[14px] text-[14px] font-extrabold text-white shadow-[0_8px_20px_rgba(222,100,73,.28)]">
            ZE
          </div>
          <h1 className="text-[22px] font-bold tracking-tight">Admin sign in</h1>
          <p className="mt-1.5 mb-6 text-[12px] leading-relaxed text-muted">
            Only the site owner can sign in here. Visitors can browse the portfolio as guests without an
            account.
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            <label className="block">
              <span className={LABEL}>Username</span>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
                className={INPUT}
                placeholder="your username"
              />
            </label>
            <label className="block">
              <span className={LABEL}>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                className={INPUT}
                placeholder="••••••••"
              />
            </label>

            <Notice>{error}</Notice>

            <button type="submit" disabled={busy} className={`${BTN_PRIMARY} w-full`}>
              <LogIn size={15} /> {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
