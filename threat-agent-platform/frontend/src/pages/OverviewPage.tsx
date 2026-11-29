import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ShieldAlert,
  Clock,
  Activity,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Server,
  RotateCw,
  TrendingUp,
  Cpu,
  Layers,
  Shield,
  Terminal,
  ExternalLink,
  ChevronRight,
  Sliders,
} from 'lucide-react';
import { API_BASE_URL } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import cyberAudio from '../utils/CyberSoundEngine';
import ObsidianTelemetryCore from '../components/ObsidianTelemetryCore';

export default function OverviewPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [activeLLM, setActiveLLM] = useState('llama-3.3-70b-versatile');
  const [telemetryThroughput, setTelemetryThroughput] = useState(1420);
  const [selectedAgentIndex, setSelectedAgentIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/v1/health`);
        if (res.data?.active_llm) setActiveLLM(res.data.active_llm);
      } catch {}
    };
    fetchHealth();
  }, []);

  const agents = [
    {
      id: 'lead-orchestrator',
      name: 'Coordinator Swarm',
      role: 'Supervising multi-agent consensus and hypothesis formulation',
      status: 'Synchronized',
      latency: '240ms',
      accuracy: '98.5%',
      model: '70B Quantized',
      specialty: 'Root-Cause Synthesis',
      accentColor: 'text-[#48B9AD] border-[#48B9AD]/30 bg-[#48B9AD]/10',
    },
    {
      id: 'email-hunter',
      name: 'Email Hunter',
      role: 'RFC 3501 IMAP envelope parsing, DKIM/SPF verification & URL sandboxing',
      status: 'Active',
      latency: '180ms',
      accuracy: '96.2%',
      model: 'Falcon-Cyber',
      specialty: 'Phishing Ingress',
      accentColor: 'text-[#D59A54] border-[#D59A54]/30 bg-[#D59A54]/10',
    },
    {
      id: 'log-forensics',
      name: 'Log Forensics',
      role: 'Syslog pattern traversal, Apache CVE-2021-41773 signature correlation',
      status: 'Active',
      latency: '310ms',
      accuracy: '97.8%',
      model: 'CodeLlama-Sec',
      specialty: 'Path Traversal Audit',
      accentColor: 'text-[#77968A] border-[#77968A]/30 bg-[#77968A]/10',
    },
    {
      id: 'network-recon',
      name: 'Network Recon',
      role: 'Autonomous C2 IP correlation, Tor exit node detection & port scan mapping',
      status: 'Active',
      latency: '195ms',
      accuracy: '95.4%',
      model: 'Network-BERT',
      specialty: 'C2 Ballistic Radar',
      accentColor: 'text-[#48B9AD] border-[#48B9AD]/30 bg-[#48B9AD]/10',
    },
    {
      id: 'adversary-validator',
      name: 'Red Team Validator',
      role: 'Adversarial exploitability verification, proof-of-concept validation',
      status: 'Active',
      latency: '270ms',
      accuracy: '94.0%',
      model: 'RedAgent-70B',
      specialty: 'Zero-Hallucination Gate',
      accentColor: 'text-[#D75C60] border-[#D75C60]/30 bg-[#D75C60]/10',
    },
  ];

  const recentTimeline = [
    {
      time: '18:24:02 UTC',
      type: 'INGRESS',
      event: 'Weaponized attachment payroll_update_q3.xlsm received via spoofed payroll portal',
      agent: 'Email Hunter',
      severity: 'HIGH',
    },
    {
      time: '18:24:03 UTC',
      type: 'EXPLOITATION',
      event: 'Directory traversal GET /icons/.%2e/etc/passwd executed against edge-proxy-01',
      agent: 'Log Forensics',
      severity: 'CRITICAL',
    },
    {
      time: '18:24:04 UTC',
      type: 'PERSISTENCE',
      event: 'Rogue RSA administrative key injected into /root/.ssh/authorized_keys',
      agent: 'Coordinator Swarm',
      severity: 'CRITICAL',
    },
    {
      time: '18:24:05 UTC',
      type: 'CONSENSUS',
      event: 'Autonomous containment directive ratified by 5/5 neural agents (96% Accord)',
      agent: 'Blue Commander',
      severity: 'RESOLVED',
    },
  ];

  return (
    <div className="w-full flex flex-col gap-12 pb-16 font-sans">
      {/* ── CHAPTER 1: CINEMATIC OPENING & HERO TELEMETRY ── */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#28353D] pb-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#48B9AD] animate-pulse" />
              <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#77968A]">
                AUTONOMOUS MULTI-AGENT THREAT INTERCEPTION
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#E7E5DE] font-display leading-[1.15]">
              Real-Time Defense at Speed.
            </h1>
            <p className="text-sm sm:text-base text-[#9BA6A3] mt-3 leading-relaxed font-sans">
              Sentinel-AI choreographs five cooperating neural specialists to detect, dissect, and isolate complex perimeter breaches in sub-second timeframes.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                navigate('/investigate');
              }}
              className="px-5 py-2.5 rounded-lg bg-[#48B9AD] hover:bg-[#3ca397] text-[#101316] font-semibold text-xs transition-all shadow-tealGlow flex items-center gap-2 cursor-pointer"
            >
              <span>Active Investigation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                navigate('/intelligence');
              }}
              className="px-4 py-2.5 rounded-lg bg-[#151B1F] hover:bg-[#1B2428] border border-[#28353D] hover:border-[#77968A] text-xs font-semibold text-[#E7E5DE] transition-all cursor-pointer"
            >
              Threat Intel
            </button>
          </div>
        </div>

        {/* 3D Obsidian Telemetry Core Centerpiece */}
        <div className="w-full">
          <ObsidianTelemetryCore onTelemetryUpdate={(s) => setTelemetryThroughput(s)} />
        </div>

        {/* Real-time Status Metric Ribbon */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#151B1F] border border-[#28353D] rounded-xl p-4 shadow-obsidianSm">
            <div className="flex items-center justify-between text-[#9BA6A3] text-xs mb-1 font-mono">
              <span>ACTIVE INCIDENTS</span>
              <ShieldAlert className="w-3.5 h-3.5 text-[#D75C60]" />
            </div>
            <div className="text-2xl font-bold font-display text-[#E7E5DE]">
              1 <span className="text-xs font-semibold text-[#D75C60] font-sans">Critical</span>
            </div>
            <span className="text-[11px] text-[#657370] mt-1 block font-mono">INC-2026-98124</span>
          </div>

          <div className="bg-[#151B1F] border border-[#28353D] rounded-xl p-4 shadow-obsidianSm">
            <div className="flex items-center justify-between text-[#9BA6A3] text-xs mb-1 font-mono">
              <span>AUTONOMOUS MTTR</span>
              <Clock className="w-3.5 h-3.5 text-[#48B9AD]" />
            </div>
            <div className="text-2xl font-bold font-display text-[#E7E5DE]">
              1.4 <span className="text-xs font-semibold text-[#48B9AD] font-sans">Seconds</span>
            </div>
            <span className="text-[11px] text-[#657370] mt-1 block font-mono">1,800x faster than SOC</span>
          </div>

          <div className="bg-[#151B1F] border border-[#28353D] rounded-xl p-4 shadow-obsidianSm">
            <div className="flex items-center justify-between text-[#9BA6A3] text-xs mb-1 font-mono">
              <span>TELEMETRY RATE</span>
              <Zap className="w-3.5 h-3.5 text-[#D59A54]" />
            </div>
            <div className="text-2xl font-bold font-display text-[#E7E5DE]">
              {telemetryThroughput.toLocaleString()} <span className="text-xs font-semibold text-[#D59A54] font-sans">pkts/s</span>
            </div>
            <span className="text-[11px] text-[#657370] mt-1 block font-mono">Subnet 192.168.1.0/24</span>
          </div>

          <div className="bg-[#151B1F] border border-[#28353D] rounded-xl p-4 shadow-obsidianSm">
            <div className="flex items-center justify-between text-[#9BA6A3] text-xs mb-1 font-mono">
              <span>NEURAL CONSENSUS</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-[#48B9AD]" />
            </div>
            <div className="text-2xl font-bold font-display text-[#E7E5DE]">
              5 / 5 <span className="text-xs font-semibold text-[#48B9AD] font-sans">Specialists</span>
            </div>
            <span className="text-[11px] text-[#657370] mt-1 block font-mono">{activeLLM}</span>
          </div>
        </div>
      </section>

      {/* ── CHAPTER 2: EDITORIAL INCIDENT SPOTLIGHT ── */}
      <section className="bg-[#151B1F] border border-[#28353D] rounded-2xl p-6 sm:p-8 shadow-obsidianMd relative overflow-hidden">
        <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-[#D75C60]" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#28353D]">
          <div>
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-[#D75C60]/15 text-[#D75C60] border border-[#D75C60]/30">
                CRITICAL BREACH IN PROGRESS
              </span>
              <span className="font-mono text-xs text-[#9BA6A3]">INC-2026-98124</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#E7E5DE] font-display mt-2">
              Spearphishing Macro & Apache CVE-2021-41773 Traversal
            </h2>
            <p className="text-xs sm:text-sm text-[#9BA6A3] mt-1.5 max-w-3xl leading-relaxed">
              Adversary established initial execution via weaponized XLSM staging payload, traversed Apache edge reverse proxy to exfiltrate root credentials, and injected unauthorized RSA public key into administrative authorized_keys.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                navigate('/investigate');
              }}
              className="px-5 py-2.5 rounded-lg bg-[#D75C60] hover:bg-[#c94f53] text-white font-semibold text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <span>Open in War Room</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                navigate('/intelligence?incidentId=INC-2026-98124');
              }}
              className="px-4 py-2.5 rounded-lg bg-[#1B2428] hover:bg-[#222B30] border border-[#28353D] text-xs font-semibold text-[#E7E5DE] transition-all cursor-pointer"
            >
              Attack Topology
            </button>
          </div>
        </div>

        {/* Forensic Vector Breakdown Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
          <div className="p-3.5 rounded-xl bg-[#101316] border border-[#28353D]">
            <span className="text-[10px] font-mono text-[#77968A] uppercase tracking-wider block">
              ADVERSARY C2 INFRASTRUCTURE
            </span>
            <span className="text-sm font-bold text-[#E7E5DE] font-mono block mt-1">
              198.51.100.44:443
            </span>
            <span className="text-[11px] text-[#9BA6A3] block mt-0.5">
              Moscow, RU · Russian APT-29 signature
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#101316] border border-[#28353D]">
            <span className="text-[10px] font-mono text-[#77968A] uppercase tracking-wider block">
              TARGET HOST BLAST RADIUS
            </span>
            <span className="text-sm font-bold text-[#E7E5DE] font-mono block mt-1">
              edge-proxy-01 (192.168.1.105)
            </span>
            <span className="text-[11px] text-[#D75C60] font-semibold block mt-0.5">
              Root Authorized Key Injected
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#101316] border border-[#28353D]">
            <span className="text-[10px] font-mono text-[#77968A] uppercase tracking-wider block">
              AUTOMATED MITIGATION STATUS
            </span>
            <span className="text-sm font-bold text-[#48B9AD] font-mono block mt-1">
              Containment Staged (96% Accord)
            </span>
            <span className="text-[11px] text-[#9BA6A3] block mt-0.5">
              Awaiting safety lock disarm in War Room
            </span>
          </div>
        </div>
      </section>

      {/* ── CHAPTER 3: FIVE COOPERATIVE NEURAL SPECIALISTS ── */}
      <section className="flex flex-col gap-6">
        <div className="flex items-center justify-between border-b border-[#28353D] pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#E7E5DE] font-display">
              Autonomous Agent Consortium
            </h2>
            <p className="text-xs sm:text-sm text-[#9BA6A3] mt-1">
              Specialized neural models performing continuous hypothesis formation and zero-hallucination verification
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-[#48B9AD]/10 text-[#48B9AD] border border-[#48B9AD]/30">
            5 / 5 OPERATIONAL
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent, idx) => (
            <div
              key={agent.id}
              onClick={() => setSelectedAgentIndex(selectedAgentIndex === idx ? null : idx)}
              className={`p-5 rounded-xl bg-[#151B1F] border transition-all cursor-pointer ${
                selectedAgentIndex === idx
                  ? 'border-[#48B9AD] shadow-tealGlow bg-[#1B2428]'
                  : 'border-[#28353D] hover:border-[#34454F] hover:bg-[#1B2428]/50'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${agent.accentColor}`}>
                  {agent.specialty}
                </span>
                <span className="text-[11px] font-mono text-[#9BA6A3]">{agent.latency}</span>
              </div>

              <h3 className="text-base font-bold text-[#E7E5DE] tracking-tight">{agent.name}</h3>
              <p className="text-xs text-[#9BA6A3] mt-1.5 leading-relaxed line-clamp-2">
                {agent.role}
              </p>

              <div className="mt-4 pt-3 border-t border-[#28353D] flex items-center justify-between text-[11px] font-mono text-[#9BA6A3]">
                <span>Model: <strong className="text-[#E7E5DE]">{agent.model}</strong></span>
                <span className="text-[#48B9AD] font-semibold">{agent.accuracy} Accord</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CHAPTER 4: TELEMETRY TIMELINE & STRATEGIC RECOMMENDATIONS ── */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline Log */}
        <div className="lg:col-span-2 bg-[#151B1F] border border-[#28353D] rounded-2xl p-6 shadow-obsidianSm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#28353D] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#48B9AD]" />
                <h3 className="text-sm font-bold text-[#E7E5DE] font-display">
                  Recent Threat Detections & Trajectory
                </h3>
              </div>
              <span className="text-[11px] font-mono text-[#77968A]">Last 5 minutes</span>
            </div>

            <div className="space-y-3 font-sans">
              {recentTimeline.map((item, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-[#101316] border border-[#28353D] flex items-start justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-[#657370]">{item.time}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#1B2428] text-[#77968A] border border-[#28353D]">
                        {item.type}
                      </span>
                      <span className="text-[10px] font-semibold text-[#E7E5DE]">{item.agent}</span>
                    </div>
                    <p className="text-[#9BA6A3] leading-relaxed">{item.event}</p>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded flex-shrink-0 ${
                      item.severity === 'CRITICAL'
                        ? 'bg-[#D75C60]/15 text-[#D75C60] border border-[#D75C60]/30'
                        : item.severity === 'HIGH'
                        ? 'bg-[#D59A54]/15 text-[#D59A54] border border-[#D59A54]/30'
                        : 'bg-[#48B9AD]/15 text-[#48B9AD] border border-[#48B9AD]/30'
                    }`}
                  >
                    {item.severity}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#28353D] mt-4 flex items-center justify-between text-xs text-[#9BA6A3]">
            <span>Automated event stream active on fd #4280</span>
            <button
              onClick={() => navigate('/sources')}
              className="text-[#48B9AD] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Conduit details</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Recommended Strategic Actions */}
        <div className="bg-[#151B1F] border border-[#28353D] rounded-2xl p-6 shadow-obsidianSm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#28353D] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#D59A54]" />
                <h3 className="text-sm font-bold text-[#E7E5DE] font-display">
                  Recommended Actions
                </h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#D59A54]/15 text-[#D59A54] border border-[#D59A54]/30">
                P0 PRIORITY
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#1B2428] border border-[#28353D] space-y-1">
                <span className="font-bold text-[#E7E5DE] block">1. Egress Null-Route C2 IP</span>
                <p className="text-[#9BA6A3] leading-relaxed">
                  Drop all outbound connections to 198.51.100.44 across perimeter edge gateways.
                </p>
                <code className="text-[10px] font-mono text-[#48B9AD] block mt-1 bg-[#101316] p-1.5 rounded border border-[#28353D]">
                  iptables -I INPUT -s 198.51.100.44 -j DROP
                </code>
              </div>

              <div className="p-3 rounded-xl bg-[#1B2428] border border-[#28353D] space-y-1">
                <span className="font-bold text-[#E7E5DE] block">2. Revoke Authorized Keys</span>
                <p className="text-[#9BA6A3] leading-relaxed">
                  Clear injected rogue RSA public key on edge-proxy-01 and rotate root certs.
                </p>
                <code className="text-[10px] font-mono text-[#D75C60] block mt-1 bg-[#101316] p-1.5 rounded border border-[#28353D]">
                  cp /dev/null /root/.ssh/authorized_keys
                </code>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              cyberAudio.tactileClick();
              navigate('/investigate');
            }}
            className="mt-6 w-full py-2.5 rounded-lg bg-[#48B9AD] hover:bg-[#3ca397] text-[#101316] font-semibold text-xs transition-all shadow-tealGlow flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Execute in War Room</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}
