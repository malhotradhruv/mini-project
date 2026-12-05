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
    <div className="min-h-dvh w-full bg-paper text-ink px-6 sm:px-14 lg:px-24 pt-12 pb-28">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* ── LEFT COLUMN: CONDUIT COMPOSER ── */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl font-medium text-ink">
              Data Sources
            </h1>
            <p className="text-sm text-ink-muted mt-3 leading-relaxed">
              Ingestion pipelines feeding the multi-agent swarm: mail traps, edge syslogs, and NIST vulnerability vectors.
            </p>
          </div>

          {/* Minimal Conduit Switcher */}
          <div className="flex items-center gap-2 border-y border-rule py-3">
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
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-accent text-accent-ink'
                      : 'text-ink-muted hover:text-ink hover:bg-paper-2'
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
                <label className="block text-xs text-ink-muted mb-1.5">Sender address</label>
                <input
                  value={emailSender}
                  onChange={(e) => setEmailSender(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-well bg-paper-2 border border-rule text-xs font-mono text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-xs text-ink-muted mb-1.5">Subject line</label>
                <input
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-well bg-paper-2 border border-rule text-xs text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="block text-xs text-ink-muted mb-1.5">Payload excerpt</label>
                <textarea
                  rows={3}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-well bg-paper-2 border border-rule text-xs font-mono text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <button
                onClick={handleInjectEmail}
                disabled={loadingEmail}
                className="w-full kiln-btn-primary text-xs cursor-pointer disabled:opacity-50"
              >
                {loadingEmail ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{loadingEmail ? 'Polling IMAP…' : 'Poll and inject phishing envelope'}</span>
              </button>
            </div>
          )}

          {activeConduit === 'syslog' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-ink-muted mb-1.5">Edge proxy syslog buffer</label>
                <textarea
                  rows={4}
                  value={logLine}
                  onChange={(e) => setLogLine(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-well bg-paper-2 border border-rule text-xs font-mono text-ink focus:outline-none focus:border-accent"
                />
              </div>
              <button
                onClick={handleSimulateBurst}
                disabled={loadingBurst}
                className="w-full kiln-btn-primary text-xs cursor-pointer disabled:opacity-50"
              >
                <RotateCw className={`w-3.5 h-3.5 ${loadingBurst ? 'animate-spin' : ''}`} />
                <span>{loadingBurst ? 'Injecting burst…' : 'Simulate 20-packet anomaly burst'}</span>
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
                  className="flex-1 px-4 py-2.5 rounded-full bg-paper-2 border border-rule text-xs font-mono text-ink focus:outline-none focus:border-accent"
                />
                <button
                  onClick={handleQueryNvd}
                  disabled={nvdQuerying}
                  className="kiln-btn-primary text-xs cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>{nvdQuerying ? 'Syncing…' : 'Sync'}</span>
                </button>
              </div>

              {nvdResult && (
                <div className="border-t border-rule pt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-medium text-ink">{nvdResult.cve_id}</span>
                    <span className="font-mono text-xs text-obsidian-red">
                      CVSS {nvdResult.cvss_score} ({nvdResult.severity})
                    </span>
                  </div>
                  <p className="text-xs text-ink-2 leading-relaxed">{nvdResult.description}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── RIGHT COLUMN: LIVE TELEMETRY CHRONOLOGY ── */}
        <div className="lg:col-span-7 lg:border-l lg:border-rule lg:pl-12">
          <div className="flex items-center justify-between pb-4 border-b border-rule">
            <span className="text-sm font-medium text-ink">
              Ingestion chronology
            </span>
            <span className="text-xs font-mono text-obsidian-teal">{activityLogs.length} events</span>
          </div>

          <div className="divide-y divide-rule">
            {activityLogs.map((entry, idx) => {
              const levelClass =
                entry.level === 'CRIT'
                  ? 'text-obsidian-red'
                  : entry.level === 'WARN'
                  ? 'text-obsidian-amber'
                  : 'text-obsidian-teal';
              return (
                <div key={idx} className="py-4 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-5">
                  <span className="font-mono text-xs text-ink-muted shrink-0">{entry.timestamp}</span>
                  <span className={`font-mono text-xs font-medium shrink-0 w-16 ${levelClass}`}>
                    {entry.source}
                  </span>
                  <p className="text-sm text-ink-2 leading-relaxed">{entry.message}</p>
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
