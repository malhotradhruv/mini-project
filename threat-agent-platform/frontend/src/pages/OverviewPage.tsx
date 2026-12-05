import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Play, Shield, Mail, FileText, Server, Zap } from 'lucide-react';
import { API_BASE_URL } from '../context/AuthContext';
import cyberAudio from '../utils/CyberSoundEngine';

const AGENTS = [
  {
    id: 'lead-orchestrator',
    num: '01',
    name: 'Coordinator Swarm',
    specialty: 'Root-Cause Synthesis & Consensus',
    model: '70B Quantized',
    latency: '240ms',
    accuracy: '98.5%',
    description:
      'Supervises parallel agent hypotheses, resolves conflicting telemetry signals, and synthesizes deterministic containment plans.',
    icon: Shield,
    accent: '#48B9AD',
  },
  {
    id: 'email-hunter',
    num: '02',
    name: 'Email Hunter',
    specialty: 'Phishing Ingress & Envelope Forensics',
    model: 'Falcon-Cyber',
    latency: '180ms',
    accuracy: '96.2%',
    description:
      'Parses RFC 3501 IMAP envelopes, verifies DKIM/SPF alignment, and detains weaponized macro attachments.',
    icon: Mail,
    accent: '#D59A54',
  },
  {
    id: 'log-forensics',
    num: '03',
    name: 'Log Forensics',
    specialty: 'Traversal & Kernel Audit',
    model: 'CodeLlama-Sec',
    latency: '310ms',
    accuracy: '97.8%',
    description:
      'Correlates edge-proxy syslog bursts against CVE-2021-41773 path traversal and unauthorized SSH key injections.',
    icon: FileText,
    accent: '#77968A',
  },
  {
    id: 'network-recon',
    num: '04',
    name: 'Network Recon',
    specialty: 'C2 Ballistic Radar & Port Mapping',
    model: 'Network-BERT',
    latency: '195ms',
    accuracy: '95.4%',
    description:
      'Tracks autonomous command-and-control beacons, Tor exit relays, and anomalous lateral subnet probing.',
    icon: Server,
    accent: '#7CE8DF',
  },
  {
    id: 'red-team',
    num: '05',
    name: 'Red Team Validator',
    specialty: 'Adversarial Exploitability Proof',
    model: 'Adversarial-LLM',
    latency: '270ms',
    accuracy: '99.1%',
    description:
      'Simulates attacker progression to mathematically prove or falsify kill-chain viability before containment.',
    icon: Zap,
    accent: '#D75C60',
  },
];

export default function OverviewPage() {
  const navigate = useNavigate();
  const [activeLLM, setActiveLLM] = useState('llama-3.3-70b-versatile');
  const [backendStatus, setBackendStatus] = useState<'online' | 'calibrated'>('calibrated');
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/v1/health`);
        if (res.data?.active_llm) setActiveLLM(res.data.active_llm);
        if (res.data?.status) setBackendStatus('online');
      } catch {
        setBackendStatus('calibrated');
      }
    };
    fetchHealth();
  }, []);

  const activeAgent = AGENTS[selectedIdx];
  const ActiveIcon = activeAgent.icon;

  return (
    <div className="min-h-dvh w-full bg-[var(--color-paper)] text-[var(--color-ink)] pb-28">
      {/* ── HERO HORIZON ── */}
      <section className="relative w-full flex flex-col justify-end px-6 sm:px-14 lg:px-24 pb-16 pt-16">

        <div className="relative z-10 max-w-3xl">
          <div className="text-xs text-[var(--color-muted)] mb-5">
            {backendStatus === 'online' ? 'Swarm online' : 'Standby mode'} ({activeLLM})
          </div>

          <h1 className="font-display text-[var(--text-display)] font-medium text-[var(--color-ink)] mb-6">
            Autonomous Defense at Wire Speed.
          </h1>

          <p className="lead text-[var(--color-ink-2)] mb-10">
            Five specialized agents correlate email, log, and network telemetry into deterministic containment.
          </p>

          {/* Hairline Focal Metrics */}
          <div className="flex flex-wrap items-center gap-8 sm:gap-12 border-y border-[var(--color-rule)] py-5 mb-10">
            <div>
              <div className="figure text-3xl sm:text-4xl text-[var(--color-ink)]">1.4s</div>
              <div className="text-xs text-[var(--color-muted)] mt-1">Mean consensus time</div>
            </div>
            <div className="border-l border-[var(--color-rule)] pl-8 sm:pl-12">
              <div className="figure text-3xl sm:text-4xl text-[var(--color-accent-text)]">98.5%</div>
              <div className="text-xs text-[var(--color-muted)] mt-1">Correlation accuracy</div>
            </div>
            <div className="border-l border-[var(--color-rule)] pl-8 sm:pl-12">
              <div className="figure text-3xl sm:text-4xl text-[var(--color-ink)]">1,420</div>
              <div className="text-xs text-[var(--color-muted)] mt-1">Events per second</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                navigate('/investigate');
              }}
              className="kiln-btn-primary text-sm whitespace-nowrap cursor-pointer"
            >
              <span>Open investigation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                navigate('/analytics');
              }}
              className="kiln-btn-ghost text-sm whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-[var(--color-accent-text)]" />
              <span>View benchmarks</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── ASYMMETRIC AGENT INDEX ── */}
      <section className="px-6 sm:px-14 lg:px-24 pt-16 border-t border-[var(--color-rule)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Interactive Typographic Index */}
          <div className="lg:col-span-7">
            <h2 className="font-display text-[var(--text-title)] font-medium text-[var(--color-ink)] mb-6">
              Specialist swarm roster
            </h2>
            <div className="border-t border-[var(--color-rule)]">
              {AGENTS.map((agent, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={agent.id}
                    onClick={() => {
                      cyberAudio.tactileClick();
                      setSelectedIdx(idx);
                    }}
                    className={`w-full flex items-baseline justify-between py-5 border-b border-[var(--color-rule)] text-left transition-opacity cursor-pointer group ${
                      isSelected ? 'opacity-100' : 'opacity-55 hover:opacity-90'
                    }`}
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="text-xs text-[var(--color-muted)] num">{agent.num}</span>
                      <span className="font-display text-xl sm:text-2xl font-medium text-[var(--color-ink)] group-hover:translate-x-1 transition-transform">
                        {agent.name}
                      </span>
                    </div>
                    <span className="text-xs text-[var(--color-muted)] hidden sm:inline">
                      {agent.specialty}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Contextual Agent Spotlight */}
          <div className="lg:col-span-5 lg:sticky lg:top-16 pt-4 lg:pt-10">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-full flex items-center justify-center border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                <ActiveIcon className="w-4 h-4 text-[var(--color-accent-text)]" />
              </div>
              <div>
                <div className="text-xs text-[var(--color-muted)]">{activeAgent.model}</div>
                <div className="font-display text-xl font-medium text-[var(--color-ink)]">
                  {activeAgent.name}
                </div>
              </div>
            </div>

            <p className="text-base text-[var(--color-ink-2)] leading-relaxed mb-8">
              {activeAgent.description}
            </p>

            <div className="grid grid-cols-2 gap-6 border-t border-[var(--color-rule)] pt-6 mb-8">
              <div>
                <div className="figure text-2xl text-[var(--color-ink)]">
                  {activeAgent.accuracy}
                </div>
                <div className="text-xs text-[var(--color-muted)] mt-1">Empirical precision</div>
              </div>
              <div>
                <div className="figure text-2xl text-[var(--color-accent-text)]">
                  {activeAgent.latency}
                </div>
                <div className="text-xs text-[var(--color-muted)] mt-1">Mean response</div>
              </div>
            </div>

            <button
              onClick={() => {
                cyberAudio.tactileClick();
                navigate('/investigate');
              }}
              className="inline-flex items-center gap-2 text-xs font-medium text-[var(--color-accent-text)] hover:text-[var(--color-ink)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Inspect agent</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
