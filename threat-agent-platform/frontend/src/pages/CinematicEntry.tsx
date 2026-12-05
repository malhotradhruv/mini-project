import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, AlertTriangle, Check } from 'lucide-react';
import cyberAudio from '../utils/CyberSoundEngine';

type ScenarioKey = 'coordinated' | 'isolated';

interface VectorRow {
  vector: string;
  iocs: string;
  status: 'Flagged' | 'Normal' | 'Hardened';
}

const SCENARIOS: Record<
  ScenarioKey,
  {
    label: string;
    formula: string;
    verdict: string;
    escalated: boolean;
    confidence: string;
    rows: VectorRow[];
  }
> = {
  coordinated: {
    label: 'Coordinated APT',
    formula: 'Email ∩ Logs ∩ Host = { 198.51.100.42, update-internal-patch.top }',
    verdict: 'Escalate incident',
    escalated: true,
    confidence: '96%',
    rows: [
      {
        vector: 'Email',
        iocs: '198.51.100.42, update-internal-patch.top',
        status: 'Flagged',
      },
      {
        vector: 'Auth log',
        iocs: '198.51.100.42, update-internal-patch.top',
        status: 'Flagged',
      },
      {
        vector: 'Host',
        iocs: '198.51.100.42, CVE-2021-41773',
        status: 'Flagged',
      },
    ],
  },
  isolated: {
    label: 'Isolated phish',
    formula: 'Email ∩ Logs ∩ Host = ∅',
    verdict: 'Suppress escalation',
    escalated: false,
    confidence: '0%',
    rows: [
      {
        vector: 'Email',
        iocs: '192.0.2.1, verify-portal.top',
        status: 'Flagged',
      },
      {
        vector: 'Auth log',
        iocs: '10.0.1.50',
        status: 'Normal',
      },
      {
        vector: 'Host',
        iocs: '127.0.0.1',
        status: 'Hardened',
      },
    ],
  },
};

export default function CinematicEntry() {
  const navigate = useNavigate();
  const [scenario, setScenario] = useState<ScenarioKey>('coordinated');
  const activeScenario = SCENARIOS[scenario];

  const go = (path: string) => {
    cyberAudio.tactileClick();
    navigate(path);
  };

  return (
    <div className="min-h-dvh w-full bg-[var(--color-paper)] text-[var(--color-ink)] flex flex-col">
      {/* Top Navigation */}
      <header className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)]">
        <div className="container h-16 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2.5 text-[var(--color-ink)] no-underline">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="w-6 h-6 text-[var(--color-ink)]"
              fill="none"
            >
              <rect x="2" y="2" width="9" height="9" rx="1.5" fill="currentColor" />
              <rect x="13" y="2" width="9" height="9" rx="1.5" fill="var(--color-accent)" />
              <rect x="2" y="13" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
              <rect x="13" y="13" width="9" height="9" rx="1.5" fill="currentColor" />
            </svg>
            <span className="font-display font-semibold text-lg tracking-tight">Quad</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/login"
              className="hidden sm:inline-block text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors"
            >
              Admin login
            </Link>
            <button
              onClick={() => go('/investigate')}
              className="kiln-btn-primary !min-h-[40px] !px-4 text-sm whitespace-nowrap cursor-pointer"
            >
              <span>Open workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Single Focused Industrial Hero */}
      <main className="container flex-1 flex items-center py-12">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left: Headline & Actions */}
          <div className="lg:col-span-5">
            <h1 className="font-display text-[var(--text-display-s)] font-semibold text-[var(--color-ink)] mb-4">
              Stop chasing isolated alerts.
            </h1>
            <p className="lead text-[var(--color-ink-2)] mb-8">
              Quad correlates email, auth logs, and host telemetry before escalating incidents.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => go('/investigate')}
                className="kiln-btn-primary text-sm whitespace-nowrap cursor-pointer"
              >
                <span>Launch triage</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => go('/intelligence')}
                className="kiln-btn-ghost text-sm whitespace-nowrap cursor-pointer"
              >
                <span>Inspect live graph</span>
              </button>
            </div>
          </div>

          {/* Right: Live Correlation Trace */}
          <div className="lg:col-span-7 bg-[var(--color-paper-2)] border border-[var(--color-ink)] rounded-[var(--radius-entry)] shadow-[var(--shadow-lift)] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-medium text-[var(--color-ink)]">
                Correlation trace
              </span>
              <div className="flex items-center gap-1 bg-[var(--color-paper)] p-1 rounded-[var(--radius-pill)] border border-[var(--color-rule)]">
                {(['coordinated', 'isolated'] as ScenarioKey[]).map((key) => {
                  const active = scenario === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        cyberAudio.tactileClick();
                        setScenario(key);
                      }}
                      className={`px-3 py-1 rounded-[var(--radius-pill)] text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                          : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      {SCENARIOS[key].label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--color-paper)] text-[var(--color-muted)] border-b border-[var(--color-rule)]">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Vector</th>
                    <th className="px-5 py-2.5 font-medium">Extracted IOCs</th>
                    <th className="px-5 py-2.5 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-rule)]">
                  {activeScenario.rows.map((row) => (
                    <tr key={row.vector}>
                      <td className="px-5 py-3.5 font-medium text-[var(--color-ink)] whitespace-nowrap">
                        {row.vector}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[var(--color-ink-2)]">
                        {row.iocs}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-[var(--radius-pill)] font-medium ${
                            row.status === 'Flagged'
                              ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-text)]'
                              : 'bg-[var(--color-green-soft)] text-[var(--color-green)]'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-4 bg-[var(--color-paper)] border-t-2 border-[var(--color-ink)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {activeScenario.escalated ? (
                  <AlertTriangle className="w-4 h-4 text-[var(--color-error)] mt-0.5 shrink-0" />
                ) : (
                  <Check className="w-4 h-4 text-[var(--color-green)] mt-0.5 shrink-0" />
                )}
                <div>
                  <div className="text-sm font-medium text-[var(--color-ink)]">
                    {activeScenario.verdict} ({activeScenario.confidence})
                  </div>
                  <code className="text-xs font-mono text-[var(--color-muted)] block mt-0.5">
                    {activeScenario.formula}
                  </code>
                </div>
              </div>

              <button
                onClick={() => go('/investigate')}
                className="text-xs font-medium text-[var(--color-accent-text)] hover:underline whitespace-nowrap cursor-pointer self-start sm:self-center"
              >
                Run in workspace
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] py-5">
        <div className="container flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--color-muted)]">
          <span>Quad Threat Correlation</span>
          <div className="flex items-center gap-6">
            <Link to="/overview" className="hover:text-[var(--color-ink)] transition-colors">
              Overview
            </Link>
            <Link to="/investigate" className="hover:text-[var(--color-ink)] transition-colors">
              Investigate
            </Link>
            <Link to="/intelligence" className="hover:text-[var(--color-ink)] transition-colors">
              Intelligence
            </Link>
            <Link to="/incidents" className="hover:text-[var(--color-ink)] transition-colors">
              Incidents
            </Link>
            <Link to="/analytics" className="hover:text-[var(--color-ink)] transition-colors">
              Analytics
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
