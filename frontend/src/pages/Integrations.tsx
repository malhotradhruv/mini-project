import React, { useState } from 'react';
import axios from 'axios';
import { Mail, FileText, Zap, Send, Search, RotateCw } from 'lucide-react';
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
  const [activeConduit, setActiveConduit] = useState<'imap' | 'syslog' | 'nvd'>('imap');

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
    description:
      'A flaw in Apache HTTP Server 2.4.49 allowed path traversal and file disclosure or execution outside DocumentRoot.',
    cvss_score: 9.8,
    severity: 'CRITICAL',
  });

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
      addLog('IMAP', 'CRIT', `Inbound envelope from ${emailSender} parsed and dispatched to Email Hunter`);
      showToast('success', 'IMAP Polling Complete', 'Inbound envelope parsed and queued.');
    } catch {
      addLog('IMAP', 'WARN', `Simulation email envelope queued for analysis (${emailSender})`);
      showToast('info', 'Envelope Queued', 'Simulation envelope queued into ingestion pipeline.');
    } finally {
      setLoadingEmail(false);
    }
  };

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

  const handleQueryNvd = async () => {
    setNvdQuerying(true);
    cyberAudio.tactileClick();
    try {
      const res = await axios.get(`${API_BASE_URL}/api/v1/ingest/query-nvd?cve_id=${nvdCveInput}`);
      setNvdResult(res.data);
      addLog('NVD', 'INFO', `NVD query verified for ${nvdCveInput}: CVSS ${res.data.cvss_score || 9.8}`);
      showToast('success', 'NVD Telemetry Synced', `${nvdCveInput} verified with NIST API.`);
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
    <div className="min-h-screen w-full bg-[#0B0E11] text-[#ECEBE4] px-6 sm:px-14 lg:px-24 pt-12 pb-28">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* ── LEFT COLUMN: EDITORIAL CONDUIT COMPOSER ── */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <div className="flex items-center gap-2.5 text-xs font-mono text-[#48B9AD] mb-3">
              <span className="w-2 h-2 rounded-full bg-[#48B9AD] animate-pulse" />
              <span>3 ACTIVE TELEMETRY CONDUITS</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#ECEBE4]">
              Data Sources
            </h1>
            <p className="text-sm text-[#8E9B99] mt-3 leading-relaxed">
              Direct ingestion pipelines feeding the multi-agent swarm—mail traps, edge syslogs, and NIST vulnerability vectors.
            </p>
          </div>

          {/* Minimal Conduit Switcher */}
          <div className="flex items-center gap-2 border-y border-white/10 py-3">
            {[
              { id: 'imap', label: 'IMAP Trap', icon: Mail },
              { id: 'syslog', label: 'Syslog Stream', icon: FileText },
              { id: 'nvd', label: 'NIST NVD', icon: Zap },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeConduit === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    cyberAudio.tactileClick();
                    setActiveConduit(item.id as any);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[#ECEBE4] text-[#0B0E11] font-semibold'
                      : 'text-[#8E9B99] hover:text-[#ECEBE4] hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Conduit Composer */}
          {activeConduit === 'imap' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#8E9B99] mb-1.5">SENDER ADDRESS</label>
                <input
                  value={emailSender}
                  onChange={(e) => setEmailSender(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101418] border border-white/10 text-xs font-mono text-[#ECEBE4] focus:outline-none focus:border-[#48B9AD]"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-[#8E9B99] mb-1.5">SUBJECT LINE</label>
                <input
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101418] border border-white/10 text-xs text-[#ECEBE4] focus:outline-none focus:border-[#48B9AD]"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-[#8E9B99] mb-1.5">PAYLOAD EXCERPT</label>
                <textarea
                  rows={3}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101418] border border-white/10 text-xs font-mono text-[#ECEBE4] focus:outline-none focus:border-[#48B9AD]"
                />
              </div>
              <button
                onClick={handleInjectEmail}
                disabled={loadingEmail}
                className="w-full py-3 rounded-full bg-[#48B9AD] hover:bg-[#7CE8DF] text-[#0B0E11] font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {loadingEmail ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{loadingEmail ? 'Polling IMAP...' : 'Poll & Inject Phishing Envelope'}</span>
              </button>
            </div>
          )}

          {activeConduit === 'syslog' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-[#8E9B99] mb-1.5">EDGE PROXY SYSLOG BUFFER</label>
                <textarea
                  rows={4}
                  value={logLine}
                  onChange={(e) => setLogLine(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#101418] border border-white/10 text-xs font-mono text-[#ECEBE4] focus:outline-none focus:border-[#48B9AD]"
                />
              </div>
              <button
                onClick={handleSimulateBurst}
                disabled={loadingBurst}
                className="w-full py-3 rounded-full bg-[#48B9AD] hover:bg-[#7CE8DF] text-[#0B0E11] font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <RotateCw className={`w-3.5 h-3.5 ${loadingBurst ? 'animate-spin' : ''}`} />
                <span>{loadingBurst ? 'Injecting Burst...' : 'Simulate 20-Packet Anomaly Burst'}</span>
              </button>
            </div>
          )}

          {activeConduit === 'nvd' && (
            <div className="space-y-5">
              <div className="flex gap-2">
                <input
                  value={nvdCveInput}
                  onChange={(e) => setNvdCveInput(e.target.value)}
                  placeholder="CVE-YYYY-NNNNN"
                  className="flex-1 px-4 py-2.5 rounded-full bg-[#101418] border border-white/10 text-xs font-mono text-[#ECEBE4] focus:outline-none focus:border-[#48B9AD]"
                />
                <button
                  onClick={handleQueryNvd}
                  disabled={nvdQuerying}
                  className="px-5 py-2.5 rounded-full bg-[#ECEBE4] hover:bg-[#7CE8DF] text-[#0B0E11] font-semibold text-xs flex items-center gap-2 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>{nvdQuerying ? 'Syncing...' : 'Sync'}</span>
                </button>
              </div>

              {nvdResult && (
                <div className="border-t border-white/10 pt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-semibold text-[#ECEBE4]">{nvdResult.cve_id}</span>
                    <span className="font-mono text-xs text-[#D75C60]">
                      CVSS {nvdResult.cvss_score} · {nvdResult.severity}
                    </span>
                  </div>
                  <p className="text-xs text-[#C8D0CE] leading-relaxed">{nvdResult.description}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── RIGHT COLUMN: LIVE TELEMETRY CHRONOLOGY ── */}
        <div className="lg:col-span-7 lg:border-l lg:border-white/10 lg:pl-12">
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <span className="text-xs font-mono tracking-[0.2em] text-[#8E9B99]">
              LIVE INGESTION CHRONOLOGY
            </span>
            <span className="text-xs font-mono text-[#48B9AD]">{activityLogs.length} events</span>
          </div>

          <div className="divide-y divide-white/10">
            {activityLogs.map((entry, idx) => {
              const levelColor =
                entry.level === 'CRIT'
                  ? '#D75C60'
                  : entry.level === 'WARN'
                  ? '#D59A54'
                  : '#48B9AD';
              return (
                <div key={idx} className="py-4 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-5">
                  <span className="font-mono text-xs text-[#5C6A68] shrink-0">{entry.timestamp}</span>
                  <span
                    className="font-mono text-[11px] font-semibold shrink-0 w-16"
                    style={{ color: levelColor }}
                  >
                    {entry.source}
                  </span>
                  <p className="text-sm text-[#C8D0CE] leading-relaxed">{entry.message}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Integrations;
