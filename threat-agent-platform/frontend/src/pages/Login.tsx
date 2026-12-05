import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Shield, Lock, User, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import cyberAudio from '../utils/CyberSoundEngine';

export const Login: React.FC = () => {
  const { isAuthenticated, login, register, deviceId } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    cyberAudio.tactileClick();

    try {
      if (isRegister) {
        await register(username, password);
        setIsRegister(false);
      } else {
        await login(username, password);
        navigate('/');
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Authentication failed. Please verify credentials.';
      setError(String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 font-sans bg-[var(--color-paper)] text-[var(--color-ink)]">
      <div className="w-full max-w-md kiln-well p-8 flex flex-col gap-6">
        {/* Brand Stamp */}
        <div className="text-center">
          <div className="w-12 h-12 rounded-[var(--radius-well)] bg-[var(--color-paper-3)] border border-[var(--color-rule)] text-[var(--color-accent-text)] flex items-center justify-center mx-auto mb-3">
            <Shield className="w-6 h-6 stroke-[2]" />
          </div>
          <h1 className="text-2xl font-medium text-[var(--color-ink)] font-display">
            Quad Operations
          </h1>
          <p className="text-sm text-[var(--color-muted)] mt-1">
            Single-device operator session
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-[var(--radius-well)] bg-[var(--color-paper-3)] border border-[var(--color-error)] text-xs text-[var(--color-error)] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="text-[var(--color-muted)] font-medium block mb-1.5">
              Analyst username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-[var(--radius-well)] p-3 text-[var(--color-ink)] text-sm focus:border-[var(--color-focus)] outline-none transition-colors"
              required
            />
          </div>

          <div>
            <label className="text-[var(--color-muted)] font-medium block mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[var(--color-paper)] border border-[var(--color-rule)] rounded-[var(--radius-well)] p-3 text-[var(--color-ink)] text-sm focus:border-[var(--color-focus)] outline-none transition-colors"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full kiln-btn-primary text-sm cursor-pointer"
          >
            <span>{loading ? 'Authenticating…' : isRegister ? 'Register identity' : 'Authenticate session'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between pt-3 border-t border-[var(--color-rule)] text-xs text-[var(--color-muted)]">
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="hover:text-[var(--color-accent-text)] font-medium transition-colors cursor-pointer"
          >
            {isRegister ? 'Back to login' : 'Register new device'}
          </button>
          <span className="truncate max-w-[160px] num">
            Device: {deviceId ? deviceId.slice(0, 12) + '…' : 'calibrated'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;
