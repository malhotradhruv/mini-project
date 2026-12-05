import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Compass,
  Crosshair,
  Network,
  Radio,
  BarChart2,
  Command,
  Shield,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import cyberAudio from '../utils/CyberSoundEngine';
import CommandPalette from './CommandPalette';

const NAV_DESTINATIONS = [
  { label: 'Overview', path: '/overview', icon: Compass },
  { label: 'Investigate', path: '/investigate', icon: Crosshair },
  { label: 'Intelligence', path: '/intelligence', icon: Network },
  { label: 'Sources', path: '/sources', icon: Radio },
  { label: 'Analytics', path: '/analytics', icon: BarChart2 },
];

export default function FloatingNav() {
  const { username, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [cmdOpen, setCmdOpen] = useState(false);

  // Hide floating dock on Entry (/), Login (/login), and Admin Login (/admin, /admin/login)
  const isHidden =
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname === '/admin' ||
    location.pathname === '/admin/login';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (isHidden) {
    return null;
  }

  return (
    <>
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-[95vw]">
        <nav
          aria-label="Primary Navigation"
          className="floating-glass rounded-full px-2.5 py-1.5 flex items-center gap-1 sm:gap-1.5"
        >
          {/* Return to Cinematic Story */}
          <button
            onClick={() => {
              cyberAudio.tactileClick();
              navigate('/');
            }}
            title="Home"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--color-accent-text)] hover:bg-[var(--color-paper-3)] transition-colors cursor-pointer shrink-0"
          >
            <Shield className="w-4 h-4" />
          </button>

          <div className="w-[1px] h-4 bg-[var(--color-rule)] mx-0.5 shrink-0" />

          {/* 5 Core Experiences */}
          <div className="flex items-center gap-0.5 sm:gap-1">
            {NAV_DESTINATIONS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => cyberAudio.tactileClick()}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                      isActive
                        ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)] font-medium'
                        : 'text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-paper-3)]'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="w-[1px] h-4 bg-[var(--color-rule)] mx-0.5 shrink-0" />

          {/* Command Palette Trigger */}
          <button
            onClick={() => {
              cyberAudio.tactileClick();
              setCmdOpen(true);
            }}
            title="Command Palette (Ctrl+K)"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-paper-3)] transition-colors cursor-pointer shrink-0"
          >
            <Command className="w-3 h-3" />
            <span>K</span>
          </button>

          {/* Operator Session / Logout */}
          {username && (
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                logout();
                navigate('/login');
              }}
              title={`Signed in as ${username} (Click to sign out)`}
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-error)] hover:bg-[var(--color-paper-3)] transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </nav>
      </div>

      <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />
    </>
  );
}
