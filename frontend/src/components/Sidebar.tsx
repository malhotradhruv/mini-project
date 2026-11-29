import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Shield,
  Search,
  Volume2,
  VolumeX,
  LogOut,
  Activity,
  Zap,
  User,
  Radio,
  Share2,
  Sliders,
  BarChart3,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import CommandPalette from './CommandPalette';
import cyberAudio from '../utils/CyberSoundEngine';
import { useToast } from '../context/ToastContext';

export default function Sidebar() {
  const { logout, username } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(() => cyberAudio.getMuted());
  const [utcTime, setUtcTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toTimeString().split(' ')[0] + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navItems = [
    { to: '/', label: 'Overview', exact: true, icon: Activity },
    { to: '/investigate', label: 'Investigation', icon: Radio },
    { to: '/intelligence', label: 'Threat Intel', icon: Share2 },
    { to: '/sources', label: 'Data Sources', icon: Sliders },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#101316]/95 backdrop-blur-md border-b border-[#28353D] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left Brand Identity: SENTINEL // OBSIDIAN */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div
              className="flex items-center gap-2.5 cursor-pointer group"
              onClick={() => navigate('/')}
            >
              <div className="w-8 h-8 rounded-lg bg-[#1B2428] border border-[#28353D] flex items-center justify-center text-[#48B9AD] transition-all group-hover:border-[#48B9AD] group-hover:shadow-tealGlow">
                <Shield className="w-4 h-4 stroke-[2.2]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold tracking-tight text-[#E7E5DE] block leading-tight font-display whitespace-nowrap">
                    Sentinel-AI
                  </span>
                  <span className="hidden sm:inline-block px-1.5 py-0.2 rounded text-[10px] font-mono font-semibold bg-[#151B1F] text-[#48B9AD] border border-[#28353D] whitespace-nowrap">
                    Obsidian
                  </span>
                </div>
                <span className="text-[10px] text-[#9BA6A3] font-medium block whitespace-nowrap tracking-wide">
                  Autonomous Multi-Agent Defense
                </span>
              </div>
            </div>
          </div>

          {/* Center 5 Primary Navigation Tabs (Desktop) */}
          <nav className="hidden md:flex items-center gap-1.5 h-full">
            {navItems.map(({ to, label, exact, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={exact}
                className={({ isActive }) =>
                  `relative px-3.5 py-2 text-xs font-medium rounded-lg transition-all flex items-center gap-2 whitespace-nowrap ${
                    isActive
                      ? 'text-[#48B9AD] font-semibold bg-[#1B2428] border border-[#28353D] shadow-obsidianSm'
                      : 'text-[#9BA6A3] hover:text-[#E7E5DE] hover:bg-[#151B1F]'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Right Precision Telemetry Controls */}
          <div className="flex items-center gap-2 sm:gap-3 text-xs flex-shrink-0">
            {/* UTC Clock Readout */}
            <span className="hidden lg:inline text-xs font-mono text-[#9BA6A3] bg-[#151B1F] px-2.5 py-1 rounded-md border border-[#28353D] whitespace-nowrap">
              {utcTime}
            </span>

            {/* Quick Command Trigger */}
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                setCmdOpen(true);
              }}
              className="flex items-center gap-1.5 sm:gap-2 text-[#9BA6A3] hover:text-[#E7E5DE] bg-[#151B1F] hover:bg-[#1B2428] border border-[#28353D] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
              title="Quick Search (⌘K / Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-[#77968A]" />
              <span className="hidden sm:inline text-xs font-medium">Search</span>
              <kbd className="text-[10px] font-mono bg-[#1B2428] text-[#9BA6A3] border border-[#28353D] px-1 py-0.2 rounded">
                ⌘K
              </kbd>
            </button>

            {/* Audio Feedback Toggle */}
            <button
              onClick={() => {
                const muted = cyberAudio.toggleMute();
                setIsMuted(muted);
                showToast(
                  muted ? 'info' : 'success',
                  muted ? 'Audio Muted' : 'Audio Feedback Active',
                  muted ? 'Tactile sound notifications disabled' : 'Harmonic telemetry chimes armed'
                );
              }}
              className="p-1.5 text-[#9BA6A3] hover:text-[#E7E5DE] rounded-lg hover:bg-[#151B1F] transition-colors cursor-pointer"
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-[#657370]" /> : <Volume2 className="w-4 h-4 text-[#48B9AD]" />}
            </button>

            {/* Analyst Profile & Exit */}
            <div className="flex items-center gap-2 pl-2 border-l border-[#28353D]">
              <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#E7E5DE]">
                <User className="w-3.5 h-3.5 text-[#77968A]" />
                <span className="font-semibold text-xs">{username || 'admin'}</span>
              </div>
              <button
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="p-1.5 text-[#9BA6A3] hover:text-[#D75C60] rounded-lg hover:bg-[#151B1F] transition-colors cursor-pointer"
                title="Log Out Session"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 text-[#9BA6A3] hover:text-[#E7E5DE] rounded-lg hover:bg-[#151B1F] transition-colors cursor-pointer"
              title="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#28353D] bg-[#101316] px-4 py-3 space-y-1.5 animate-in slide-in-from-top-2 duration-150">
            {navItems.map(({ to, label, exact, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={exact}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `w-full px-3 py-2 text-xs font-medium rounded-lg transition-all flex items-center gap-2.5 ${
                    isActive
                      ? 'text-[#48B9AD] font-semibold bg-[#1B2428] border border-[#28353D]'
                      : 'text-[#9BA6A3] hover:text-[#E7E5DE] hover:bg-[#151B1F]'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
            <div className="pt-2 mt-2 border-t border-[#28353D] flex items-center justify-between text-xs text-[#9BA6A3]">
              <span className="font-mono text-[11px]">{utcTime}</span>
              <span className="font-semibold text-[#E7E5DE]">{username || 'admin'}</span>
            </div>
          </div>
        )}
      </header>

      <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />
    </>
  );
}

export { Sidebar };
