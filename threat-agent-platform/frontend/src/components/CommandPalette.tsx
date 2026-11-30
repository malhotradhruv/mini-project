import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Radio,
  Share2,
  Sliders,
  BarChart3,
  Terminal,
  Zap,
  Lock,
  ArrowRight,
  Shield,
  X,
  Mail,
  Layers,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import cyberAudio from '../utils/CyberSoundEngine';

interface CommandItem {
  id: string;
  title: string;
  category: 'Navigation' | 'Actions';
  icon: any;
  shortcut?: string;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const commands: CommandItem[] = [
    {
      id: 'nav-overview',
      title: 'Go to Overview & Telemetry',
      category: 'Navigation',
      icon: Shield,
      shortcut: 'G O',
      action: () => {
        cyberAudio.tactileClick();
        navigate('/overview');
        onClose();
      },
    },
    {
      id: 'nav-cinematic',
      title: 'Replay Cinematic Entry (The Pursuit of Intelligence)',
      category: 'Navigation',
      icon: Zap,
      shortcut: 'G C',
      action: () => {
        cyberAudio.tactileClick();
        navigate('/');
        onClose();
      },
    },
    {
      id: 'nav-investigate',
      title: 'Go to Investigation Workspace (Multi-Agent Swarm)',
      category: 'Navigation',
      icon: Radio,
      shortcut: 'G W',
      action: () => {
        cyberAudio.tactileClick();
        navigate('/investigate');
        onClose();
      },
    },
    {
      id: 'nav-intelligence',
      title: 'Go to Threat Intelligence & Relationship Graph',
      category: 'Navigation',
      icon: Share2,
      shortcut: 'G T',
      action: () => {
        cyberAudio.tactileClick();
        navigate('/intelligence');
        onClose();
      },
    },
    {
      id: 'nav-sources',
      title: 'Go to Data Sources & Ingestion Conduits',
      category: 'Navigation',
      icon: Sliders,
      shortcut: 'G D',
      action: () => {
        cyberAudio.tactileClick();
        navigate('/sources');
        onClose();
      },
    },
    {
      id: 'nav-analytics',
      title: 'Go to Analytics & Empirical Benchmarks',
      category: 'Navigation',
      icon: BarChart3,
      shortcut: 'G A',
      action: () => {
        cyberAudio.tactileClick();
        navigate('/analytics');
        onClose();
      },
    },
    {
      id: 'act-investigate',
      title: 'Trigger Autonomous Swarm Investigation',
      category: 'Actions',
      icon: Zap,
      shortcut: '⌘ R',
      action: () => {
        cyberAudio.tactileClick();
        navigate('/investigate');
        showToast('info', 'Swarm Deliberation Staged', 'Reviewing active incident INC-2026-98124');
        onClose();
      },
    },
    {
      id: 'act-sources-email',
      title: 'Dispatch Test Phishing Envelope (IMAP Daemon)',
      category: 'Actions',
      icon: Mail,
      action: () => {
        cyberAudio.tactileClick();
        navigate('/sources');
        onClose();
      },
    },
    {
      id: 'act-benchmarks',
      title: 'Run IEEE Access Latency Probe',
      category: 'Actions',
      icon: Terminal,
      action: () => {
        cyberAudio.tactileClick();
        navigate('/analytics');
        onClose();
      },
    },
  ];

  const filtered = commands.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filtered.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        filtered[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#101316]/75 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#151B1F] border border-[#28353D] rounded-xl shadow-obsidianLg overflow-hidden flex flex-col font-sans animate-in fade-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#28353D]">
          <Search className="w-4 h-4 text-[#77968A] flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command or jump to page..."
            className="w-full bg-transparent text-[#E7E5DE] text-sm font-sans placeholder:text-[#657370] focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 rounded bg-[#1B2428] border border-[#28353D] text-[10px] font-mono text-[#9BA6A3]">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#9BA6A3] font-sans">
              No results matching "{query}"
            </div>
          ) : (
            filtered.map((cmd, idx) => {
              const IconComponent = cmd.icon;
              const isSelected = idx === selectedIndex;

              return (
                <button
                  key={cmd.id}
                  onClick={() => cmd.action()}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1B2428] text-[#48B9AD] border border-[#28353D]'
                      : 'text-[#E7E5DE] hover:bg-[#1B2428]/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`p-1.5 rounded-md ${
                        isSelected ? 'bg-[#48B9AD] text-[#101316]' : 'bg-[#1B2428] text-[#77968A]'
                      }`}
                    >
                      <IconComponent className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate">{cmd.title}</span>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                    <span className="text-[10px] text-[#9BA6A3] bg-[#101316] border border-[#28353D] px-1.5 py-0.5 rounded font-mono">
                      {cmd.category}
                    </span>
                    {cmd.shortcut && (
                      <kbd className="text-[10px] font-mono text-[#48B9AD] bg-[#101316] border border-[#28353D] px-1.5 py-0.5 rounded">
                        {cmd.shortcut}
                      </kbd>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 border-t border-[#28353D] bg-[#101316] flex items-center justify-between text-[11px] text-[#9BA6A3] font-sans">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>ESC Close</span>
          </div>
          <span className="font-semibold text-[#E7E5DE] font-display">Sentinel // Obsidian Intelligence</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
