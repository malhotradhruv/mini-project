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
    <div className="min-h-[75vh] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-[#151B1F] border border-[#28353D] rounded-2xl p-8 shadow-obsidianLg flex flex-col gap-6">
        {/* Brand Stamp */}
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-[#1B2428] border border-[#28353D] text-[#48B9AD] flex items-center justify-center mx-auto mb-3 shadow-obsidianSm">
            <Shield className="w-6 h-6 stroke-[2.2]" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#E7E5DE] font-display">
            Sentinel // Obsidian Intelligence
          </h1>
          <p className="text-xs text-[#9BA6A3] mt-1 font-mono">
            Cryptographic Single-Device Session
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#D75C60]/15 border border-[#D75C60]/30 text-xs text-[#D75C60] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
          <div>
            <label className="text-[#9BA6A3] font-medium block mb-1">
              Analyst Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-[#101316] border border-[#28353D] rounded-lg p-2.5 text-[#E7E5DE] text-xs focus:border-[#48B9AD] outline-none transition-colors"
              required
            />
          </div>

          <div>
            <label className="text-[#9BA6A3] font-medium block mb-1">
              Security Key / Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#101316] border border-[#28353D] rounded-lg p-2.5 text-[#E7E5DE] text-xs focus:border-[#48B9AD] outline-none transition-colors"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#48B9AD] hover:bg-[#3ca397] text-[#101316] font-semibold font-sans text-xs transition-all shadow-tealGlow cursor-pointer flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Authenticating...' : isRegister ? 'Register Identity' : 'Authenticate Session'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="flex items-center justify-between pt-2 border-t border-[#28353D] text-[11px] text-[#9BA6A3] font-mono">
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="hover:text-[#48B9AD] font-medium transition-colors cursor-pointer"
          >
            {isRegister ? '← Back to Login' : 'Register New Device'}
          </button>
          <span className="text-[10px] text-[#657370] truncate max-w-[150px]">
            DevID: {deviceId ? deviceId.slice(0, 12) + '...' : 'calibrated'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;
