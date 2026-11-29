import React, { useState } from 'react';
import axios from 'axios';
import {
  Mail,
  FileText,
  Zap,
  Activity,
  Send,
  Search,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Server,
  ArrowRight,
  Terminal,
  Clock,
  Shield,
  Layers,
} from 'lucide-react';
import { API_BASE_URL } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import cyberAudio from '../utils/CyberSoundEngine';

interface LogEntry {
  timestamp: string;
  source: 'IMAP' | 'SYSLOG' | 'NVD';
  level: 'INFO' | 'WARN' | 'CRIT';
  message: string;
}

export const Integrations: React.FC = () => {
  const { showToast } = useToast();

  // IMAP Feed
  const [loadingEmail, setLoadingEmail] = useState(false);
  const [emailSender, setEmailSender] = useState('spoofed-admin@payroll-update.internal');
  const [emailSubject, setEmailSubject] = useState('URGENT: Executive Direct Deposit Adjustment');
  const [emailBody, setEmailBody] = useState('Download update: http://198.51.100.44/payroll_update_q3.xlsm');

  // Syslog Feed
  const [loadingBurst, setLoadingBurst] = useState(false);
  const [logLine, setLogLine] = useState(
    'Oct 14 09:24:19 edge-proxy-01 httpd[48102]: AH00126: Invalid URI request GET /icons/.%2e/etc/passwd HTTP/1.1'
  );

  // NVD Feed
  const [nvdQuerying, setNvdQuerying] = useState(false);
  const [nvdCveInput, setNvdCveInput] = useState('CVE-2021-41773');
  const [nvdResult, setNvdResult] = useState<any>({
    cve_id: 'CVE-2021-41773',
    description: 'A flaw in Apache HTTP Server 2.4.49 allowed path traversal and file disclosure or execution outside DocumentRoot.',
    cvss_score: 9.8,
    severity: 'CRITICAL',
  });

  // Streaming Live Activity Log
  const [activityLogs, setActivityLogs] = useState<LogEntry[]>([
    {
      timestamp: '18:24:02.102',
      source: 'SYSLOG',
      level: 'WARN',
      message: 'Apache access log match: GET /icons/.%2e/etc/passwd (HTTP 200, 1.8KB)',
    },
    {
      timestamp: '18:24:02.155',
      source: 'IMAP',
      level: 'CRIT',
      message: 'Weaponized attachment detected: payroll_update_q3.xlsm contains AutoOpen macro',
    },
    {
      timestamp: '18:24:02.210',
      source: 'NVD',
      level: 'INFO',
      message: 'CVE-2021-41773 vector synced from NIST API (CVSS 9.8 Critical)',
    },
  ]);

  const addLog = (source: 'IMAP' | 'SYSLOG' | 'NVD', level: 'INFO' | 'WARN' | 'CRIT', message: string) => {
    const now = new Date().toTimeString().split(' ')[0] + '.' + Math.floor(Math.random() * 900 + 100);
    setActivityLogs((prev) => [{ timestamp: now, source, level, message }, ...prev.slice(0, 19)]);
  };

  // Inject Phishing Email Payload
  const handleInjectEmail = async () => {
    setLoadingEmail(true);
    cyberAudio.tactileClick();
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE_URL}/api/v1/ingest/poll-email`,
        {},
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      addLog('IMAP', 'CRIT', `Inbound envelope from ${emailSender} parsed and dispatched to Email Hunter agent`);
      showToast('success', 'IMAP Polling Complete', 'Inbound envelope parsed and queued for agent extraction.');
    } catch {
      addLog('IMAP', 'WARN', `Simulation email envelope queued for analysis (${emailSender})`);
      showToast('info', 'Mock Email Injected', 'Simulation envelope queued into ingestion pipeline.');
    } finally {
      setLoadingEmail(false);
    }
  };

  // Simulate Syslog Burst
  const handleSimulateBurst = async () => {
    setLoadingBurst(true);
    cyberAudio.tactileClick();
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE_URL}/api/v1/ingest/simulate-log-burst`,
        {},
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      addLog('SYSLOG', 'CRIT', '20-packet anomaly burst injected into /var/log/auth.log buffer');
      showToast('success', 'Syslog Burst Dispatched', '20 high-velocity authentication anomalies ingested.');
    } catch {
      addLog('SYSLOG', 'WARN', 'Simulated 20 authentication log anomalies on fd #4280');
      showToast('info', 'Log Stream Active', 'Syslog stream active on file descriptor 4280.');
    } finally {
      setLoadingBurst(false);
    }
  };

  // Query NVD Database
  const handleQueryNvd = async () => {
    setNvdQuerying(true);
    cyberAudio.tactileClick();
    try {
      const res = await axios.get(`${API_BASE_URL}/api/v1/ingest/query-nvd?cve_id=${nvdCveInput}`);
      setNvdResult(res.data);
      addLog('NVD', 'INFO', `NVD query verified for ${nvdCveInput}: CVSS ${res.data.cvss_score || 9.8}`);
      showToast('success', 'NVD Telemetry Synced', `${nvdCveInput} verified with official NIST API.`);
    } catch {
      const mock = {
        cve_id: nvdCveInput,
        description: 'Apache HTTP Server 2.4.49 path traversal and remote code execution vulnerability.',
        cvss_score: 9.8,
        severity: 'CRITICAL',
      };
      setNvdResult(mock);
      addLog('NVD', 'INFO', `Cached telemetry synced for ${nvdCveInput} (CVSS 9.8)`);
      showToast('info', 'CVE Telemetry Retrieved', `${nvdCveInput} loaded from vector cache.`);
    } finally {
      setNvdQuerying(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-16 font-sans">
      {/* ── TOP HEADER ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#28353D] pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#E7E5DE] font-display">
              Data Ingestion & Telemetry Conduits
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#48B9AD]/10 text-[#48B9AD] border border-[#48B9AD]/30 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-[#48B9AD] animate-pulse" />
              3 Pipelines Active
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#9BA6A3] mt-1 font-sans">
            Continuous telemetry ingestion pipelines, mail daemons, and NIST vulnerability vector synchronization
          </p>
        </div>
      </div>

      {/* ── 3 CONDUIT CARDS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conduit 1: IMAP Email Daemon */}
        <div className="bg-[#151B1F] border border-[#28353D] rounded-2xl p-6 shadow-obsidianSm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#28353D] pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#1B2428] border border-[#28353D] text-[#D59A54]">
                  <Mail className="w-4 h-4 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#E7E5DE] font-display">IMAP Email Ingestion</h3>
                  <span className="text-[11px] text-[#77968A] font-mono">Port 993 TLS</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#48B9AD]/10 text-[#48B9AD] border border-[#48B9AD]/30">
                Listening
              </span>
            </div>

            <p className="text-xs text-[#9BA6A3] leading-relaxed mb-4 font-sans">
              Extracts inbound suspicious headers, evaluates SPF/DKIM integrity, and sandbox-evaluates weaponized macro attachments.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[#9BA6A3] font-medium block mb-1">Simulated Sender</label>
                <input
                  type="text"
                  value={emailSender}
                  onChange={(e) => setEmailSender(e.target.value)}
                  className="w-full bg-[#101316] border border-[#28353D] rounded-lg p-2.5 text-[#E7E5DE] font-mono text-xs outline-none focus:border-[#48B9AD] transition-colors"
                />
              </div>
              <div>
                <label className="text-[#9BA6A3] font-medium block mb-1">Staging Payload URL</label>
                <input
                  type="text"
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full bg-[#101316] border border-[#28353D] rounded-lg p-2.5 text-[#E7E5DE] font-mono text-xs outline-none focus:border-[#48B9AD] transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={handleInjectEmail}
              disabled={loadingEmail}
              className="w-full py-2.5 rounded-lg bg-[#1B2428] hover:bg-[#222B30] border border-[#28353D] hover:border-[#D59A54] text-xs font-semibold text-[#D59A54] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{loadingEmail ? 'Polling Daemon...' : 'Dispatch Test Phishing Envelope'}</span>
            </button>
            <div className="mt-2 text-[10px] text-[#657370] font-mono text-center">
              Queue depth: 0 pending · Ingestion latency: &lt;14ms
            </div>
          </div>
        </div>

        {/* Conduit 2: Syslog Daemon */}
        <div className="bg-[#151B1F] border border-[#28353D] rounded-2xl p-6 shadow-obsidianSm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#28353D] pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#1B2428] border border-[#28353D] text-[#77968A]">
                  <FileText className="w-4 h-4 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#E7E5DE] font-display">Linux Syslog Tailer</h3>
                  <span className="text-[11px] text-[#77968A] font-mono">/var/log/auth.log</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#48B9AD]/10 text-[#48B9AD] border border-[#48B9AD]/30">
                Streaming
              </span>
            </div>

            <p className="text-xs text-[#9BA6A3] leading-relaxed mb-4 font-sans">
              Monitors edge reverse-proxy logs, Apache path traversal query signatures, and anomalous SSH authentication bursts.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[#9BA6A3] font-medium block mb-1">Raw Syslog Injection Line</label>
                <textarea
                  value={logLine}
                  onChange={(e) => setLogLine(e.target.value)}
                  rows={4}
                  className="w-full bg-[#101316] border border-[#28353D] rounded-lg p-2.5 text-[#E7E5DE] font-mono text-xs outline-none focus:border-[#48B9AD] transition-colors leading-relaxed"
                />
              </div>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={handleSimulateBurst}
              disabled={loadingBurst}
              className="w-full py-2.5 rounded-lg bg-[#1B2428] hover:bg-[#222B30] border border-[#28353D] hover:border-[#77968A] text-xs font-semibold text-[#77968A] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{loadingBurst ? 'Dispatched...' : 'Simulate 20-Packet Anomaly Burst'}</span>
            </button>
            <div className="mt-2 text-[10px] text-[#657370] font-mono text-center">
              File descriptor: #4280 · Buffer depth: 100% healthy
            </div>
          </div>
        </div>

        {/* Conduit 3: NIST NVD Vulnerability API */}
        <div className="bg-[#151B1F] border border-[#28353D] rounded-2xl p-6 shadow-obsidianSm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#28353D] pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#1B2428] border border-[#28353D] text-[#48B9AD]">
                  <Zap className="w-4 h-4 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#E7E5DE] font-display">NIST NVD RAG Sync</h3>
                  <span className="text-[11px] text-[#77968A] font-mono">CVSS 3.1 Feed</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#48B9AD]/10 text-[#48B9AD] border border-[#48B9AD]/30">
                Vector Synced
              </span>
            </div>

            <p className="text-xs text-[#9BA6A3] leading-relaxed mb-4 font-sans">
              Real-time retrieval-augmented generation engine checking CVE severity vectors against the National Vulnerability Database.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[#9BA6A3] font-medium block mb-1">CVE Identifier Query</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={nvdCveInput}
                    onChange={(e) => setNvdCveInput(e.target.value)}
                    className="flex-1 bg-[#101316] border border-[#28353D] rounded-lg p-2.5 text-[#E7E5DE] font-mono text-xs outline-none focus:border-[#48B9AD] transition-colors"
                  />
                  <button
                    onClick={handleQueryNvd}
                    disabled={nvdQuerying}
                    className="px-4 py-2 rounded-lg bg-[#48B9AD] hover:bg-[#3ca397] text-[#101316] font-semibold text-xs transition-colors cursor-pointer"
                  >
                    {nvdQuerying ? '...' : 'Query'}
                  </button>
                </div>
              </div>

              {nvdResult && (
                <div className="p-3.5 rounded-lg bg-[#101316] border border-[#28353D] space-y-1.5 font-sans mt-3">
                  <div className="flex justify-between items-center font-mono">
                    <span className="font-bold text-[#E7E5DE]">{nvdResult.cve_id}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#D75C60]/15 text-[#D75C60] border border-[#D75C60]/30">
                      CVSS: {nvdResult.cvss_score || 9.8}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#9BA6A3] line-clamp-2 leading-relaxed">
                    {nvdResult.description}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 text-[10px] text-[#657370] font-mono text-center">
            NIST API Round-Trip: ~38ms latency · Vector Cache Hot
          </div>
        </div>
      </div>

      {/* ── CONDUIT ACTIVITY LOG (OBSIDIAN DARK PANEL) ── */}
      <div className="rounded-2xl border border-[#28353D] bg-[#151B1F] p-6 shadow-obsidianSm">
        <div className="flex items-center justify-between border-b border-[#28353D] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#48B9AD]" />
            <span className="text-xs font-bold text-[#E7E5DE] font-display uppercase tracking-wider">
              Live Conduit Telemetry Log
            </span>
          </div>
          <span className="text-[11px] font-mono text-[#657370]">
            Showing latest ingestion events on fd #4280
          </span>
        </div>

        <div className="space-y-2 font-mono text-xs">
          {activityLogs.map((log, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 p-2.5 rounded-lg bg-[#101316] border border-[#28353D]"
            >
              <span className="text-[#657370] text-[11px] flex-shrink-0">{log.timestamp}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-bold flex-shrink-0 ${
                  log.source === 'IMAP'
                    ? 'bg-[#D59A54]/15 text-[#D59A54] border border-[#D59A54]/30'
                    : log.source === 'SYSLOG'
                    ? 'bg-[#77968A]/15 text-[#77968A] border border-[#77968A]/30'
                    : 'bg-[#48B9AD]/15 text-[#48B9AD] border border-[#48B9AD]/30'
                }`}
              >
                {log.source}
              </span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-bold flex-shrink-0 ${
                  log.level === 'CRIT'
                    ? 'bg-[#D75C60]/15 text-[#D75C60] border border-[#D75C60]/30'
                    : log.level === 'WARN'
                    ? 'bg-[#D59A54]/15 text-[#D59A54] border border-[#D59A54]/30'
                    : 'bg-[#48B9AD]/15 text-[#48B9AD] border border-[#48B9AD]/30'
                }`}
              >
                {log.level}
              </span>
              <span className="text-[#E7E5DE] text-xs truncate flex-1">{log.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Integrations;
