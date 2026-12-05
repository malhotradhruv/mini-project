import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, Lock, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import cyberAudio from '../utils/CyberSoundEngine';

export const AdminLogin: React.FC = () => {
  const { isAuthenticated, username: currentUser, role, login, logout, deviceId } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    cyberAudio.tactileClick();

    try {
      await login(username.trim(), password);
      navigate('/overview');
    } catch (err: any) {
      const msg =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Invalid administrator credentials.';
      setError(String(msg));
    } finally {
      setLoading(false);
    }
  };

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

      {/* Centered Admin Sign-In Sheet */}
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md bg-[var(--color-paper-2)] border border-[var(--color-ink)] rounded-[var(--radius-entry)] shadow-[var(--shadow-lift)] p-7 sm:p-8 flex flex-col gap-6">
          <div className="flex items-start justify-between gap-4 border-b border-[var(--color-rule)] pb-5">
            <div>
              <h1 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
                Admin sign in
              </h1>
              <p className="text-sm text-[var(--color-muted)] mt-1">
                Authenticate an administrator session for Quad operations.
              </p>
            </div>
            <div className="w-10 h-10 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-paper)] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-[var(--color-accent-text)]" />
            </div>
          </div>

          {isAuthenticated && (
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
                  onClick={() => navigate('/overview')}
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
                Administrator username
              </label>
              <input
                id="admin-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                className="w-full bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-[var(--radius-card)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-focus)] outline-none transition-colors"
                required
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-[var(--color-muted)] mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
                className="w-full bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-[var(--radius-card)] px-3.5 py-2.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-focus)] outline-none transition-colors"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full kiln-btn-primary text-sm cursor-pointer"
            >
              <span>{loading ? 'Signing in…' : 'Sign in as admin'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-[var(--color-rule)] flex items-center justify-between text-xs text-[var(--color-muted)]">
            <Link to="/login" className="hover:text-[var(--color-ink)] transition-colors">
              Standard operator login
            </Link>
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
