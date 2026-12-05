import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Lock, LogOut } from 'lucide-react';
import { API_BASE_URL, useAuth } from '../context/AuthContext';
import cyberAudio from '../utils/CyberSoundEngine';

type AuthMode = 'login' | 'register' | 'reset';

export const AdminLogin: React.FC = () => {
  const { isAuthenticated, username: currentUser, role, login, register, logout, deviceId } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setNotice(null);
    setPassword('');
    setConfirmPassword('');
    if (next === 'register' && username === 'admin') {
      setUsername('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if ((mode === 'register' || mode === 'reset') && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    cyberAudio.tactileClick();

    try {
      if (mode === 'login') {
        await login(username.trim(), password);
        navigate('/investigate');
      } else if (mode === 'register') {
        await register(username.trim(), password);
        setNotice(`Account "${username.trim()}" created. You can sign in now.`);
        setMode('login');
        setPassword('');
        setConfirmPassword('');
      } else {
        await axios.post(`${API_BASE_URL}/api/v1/auth/reset-password`, {
          username: username.trim(),
          new_password: password,
          device_id: deviceId,
        });
        setNotice(`Password updated for "${username.trim()}". Sign in with your new password.`);
        setMode('login');
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Request failed. Please verify your details.';
      setError(String(msg));
    } finally {
      setLoading(false);
    }
  };

  const titles: Record<AuthMode, { heading: string; sub: string; cta: string }> = {
    login: {
      heading: 'Admin sign in',
      sub: 'Authenticate an administrator session for Quad operations.',
      cta: loading ? 'Signing in…' : 'Sign in as admin',
    },
    register: {
      heading: 'Create account',
      sub: 'Register a new operator or administrator account.',
      cta: loading ? 'Creating account…' : 'Create account',
    },
    reset: {
      heading: 'Reset password',
      sub: 'Set a new password for an existing Quad account.',
      cta: loading ? 'Updating password…' : 'Update password',
    },
  };

  const activeCopy = titles[mode];

  return (
    <div className="min-h-dvh w-full bg-[var(--color-paper)] text-[var(--color-ink)] flex flex-col">
      {/* Minimal Top Bar */}
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]">
        <div className="container h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 text-[var(--color-ink)] no-underline">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="w-6 h-6 text-[var(--color-ink)]"
              fill="none"
            >
              <rect x="2" y="2" width="9" height="9" rx="1.5" fill="currentColor" />
              <rect x="13" y="2" width="9" height="9" rx="1.5" fill="var(--color-accent)" />
              <rect x="2" y="13" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
              <rect x="13" y="13" width="9" height="9" rx="1.5" fill="currentColor" />
            </svg>
            <span className="font-display font-semibold text-lg tracking-tight">Quad</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to home</span>
          </Link>
        </div>
      </header>

      {/* Centered Admin Auth Sheet */}
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md bg-[var(--color-paper-2)] border border-[var(--color-ink)] rounded-[var(--radius-entry)] shadow-[var(--shadow-lift)] p-7 sm:p-8 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4 border-b border-[var(--color-rule)] pb-4">
            <div>
              <h1 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
                {activeCopy.heading}
              </h1>
              <p className="text-sm text-[var(--color-muted)] mt-1">
                {activeCopy.sub}
              </p>
            </div>
            <div className="w-10 h-10 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-paper)] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-[var(--color-accent-text)]" />
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-[var(--color-paper)] p-1 rounded-[var(--radius-pill)] border border-[var(--color-rule)] text-xs">
            {(
              [
                { id: 'login', label: 'Sign in' },
                { id: 'register', label: 'New account' },
                { id: 'reset', label: 'Forgot password' },
              ] as { id: AuthMode; label: string }[]
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchMode(tab.id)}
                  className={`py-1.5 px-2 rounded-[var(--radius-pill)] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {isAuthenticated && mode === 'login' && (
            <div className="p-3.5 rounded-[var(--radius-card)] bg-[var(--color-paper)] border border-[var(--color-rule)] flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-medium text-[var(--color-ink)]">
                  Signed in as {currentUser || 'admin'}
                </div>
                <div className="text-[var(--color-muted)] mt-0.5">
                  Role: {role || 'ADMIN'}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/investigate')}
                  className="px-3 py-1.5 rounded-[var(--radius-pill)] bg-[var(--color-accent)] text-[var(--color-accent-ink)] font-medium cursor-pointer"
                >
                  Continue
                </button>
                <button
                  type="button"
                  onClick={() => {
                    cyberAudio.tactileClick();
                    logout();
                  }}
                  aria-label="Sign out"
                  title="Sign out"
                  className="p-1.5 rounded-[var(--radius-pill)] border border-[var(--color-rule)] text-[var(--color-muted)] hover:text-[var(--color-error)] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {notice && (
            <div className="p-3 rounded-[var(--radius-card)] bg-[var(--color-green-soft)] border border-[var(--color-green)] text-xs text-[var(--color-green)] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-[var(--radius-card)] bg-[var(--color-paper)] border border-[var(--color-error)] text-xs text-[var(--color-error)] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-medium text-[var(--color-muted)] mb-1.5"
              >
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                autoComplete="username"
                className="w-full bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-[var(--radius-card)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-focus)] outline-none transition-colors"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-[var(--color-muted)]"
                >
                  {mode === 'reset' ? 'New password' : 'Password'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-xs text-[var(--color-accent-text)] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'reset' ? 'Enter new password' : 'Enter password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="w-full bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-[var(--radius-card)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-focus)] outline-none transition-colors"
                required
              />
            </div>

            {(mode === 'register' || mode === 'reset') && (
              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-xs font-medium text-[var(--color-muted)] mb-1.5"
                >
                  Confirm password
                </label>
                <input
                  id="admin-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  className="w-full bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-[var(--radius-card)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-focus)] outline-none transition-colors"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full kiln-btn-primary text-sm cursor-pointer"
            >
              <span>{activeCopy.cta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-[var(--color-rule)] flex items-center justify-between text-xs text-[var(--color-muted)]">
            {mode === 'login' ? (
              <button
                type="button"
                onClick={() => switchMode('register')}
                className="hover:text-[var(--color-ink)] transition-colors cursor-pointer"
              >
                Create new account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="hover:text-[var(--color-ink)] transition-colors cursor-pointer"
              >
                Back to sign in
              </button>
            )}
            <span className="font-mono truncate max-w-[160px]">
              {deviceId ? deviceId.slice(0, 12) + '…' : 'device-ready'}
            </span>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLogin;
