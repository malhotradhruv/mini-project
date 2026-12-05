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
      className="fixed inset-0 z-50 bg-paper/85 flex items-start justify-center pt-20 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-paper-2 border border-rule rounded-well overflow-hidden flex flex-col font-sans"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-rule">
          <Search className="w-4 h-4 text-ink-muted flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command or jump to page…"
            className="w-full bg-transparent text-ink text-sm font-sans placeholder:text-ink-muted focus:outline-none"
          />
          <kbd className="px-1.5 py-0.5 rounded bg-paper-3 border border-rule text-xs font-mono text-ink-muted">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-ink-muted font-sans">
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
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-well text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-paper-3 text-obsidian-teal border border-rule'
                      : 'text-ink hover:bg-paper-3'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`p-1.5 rounded-md ${
                        isSelected ? 'bg-accent text-accent-ink' : 'bg-paper-3 text-ink-muted'
                      }`}
                    >
                      <IconComponent className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate">{cmd.title}</span>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                    <span className="text-xs text-ink-muted bg-paper border border-rule px-1.5 py-0.5 rounded">
                      {cmd.category}
                    </span>
                    {cmd.shortcut && (
                      <kbd className="text-xs font-mono text-obsidian-teal bg-paper border border-rule px-1.5 py-0.5 rounded">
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
        <div className="px-4 py-2.5 border-t border-rule bg-paper flex items-center justify-between text-xs text-ink-muted font-sans">
          <div className="flex items-center gap-3">
            <span>Navigate</span>
            <span>Select</span>
            <span>ESC Close</span>
          </div>
          <span className="font-medium text-ink font-display">Quad Threat Intelligence</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
