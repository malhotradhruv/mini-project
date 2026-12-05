import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Database,
  Search,
  Download,
  Terminal,
  Copy,
  Check,
  RotateCw,
  X,
  FileText,
  Activity,
  Layers,
  ArrowRight,
  Shield,
} from 'lucide-react';
import { API_BASE_URL } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import cyberAudio from '../utils/CyberSoundEngine';

interface IncidentRecordItem {
  id: string;
  created_at: string;
  severity: string;
  confidence_score: number;
  root_cause: string;
  correlated_entities: Record<string, any>;
  containment_commands: string[];
}

export const Incidents: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [incidents, setIncidents] = useState<IncidentRecordItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedIncident, setSelectedIncident] = useState<IncidentRecordItem | null>(null);

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/v1/incidents`);
      setIncidents(res.data || []);
    } catch {
      setIncidents([
        {
          id: 'INC-2026-98124',
          created_at: new Date().toISOString(),
          severity: 'CRITICAL',
          confidence_score: 96.0,
          root_cause: 'Spearphishing macro execution leading to Apache CVE-2021-41773 path traversal and root privilege escalation.',
          correlated_entities: {
            c2_ip: '198.51.100.44',
            target_ip: '192.168.1.105',
            cve: 'CVE-2021-41773',
          },
          containment_commands: [
            'iptables -I INPUT -s 198.51.100.44 -j DROP',
            'kill -9 48211 48210',
            'cp /dev/null /root/.ssh/authorized_keys',
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const filteredIncidents = incidents.filter(
    (inc) =>
      inc.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inc.root_cause?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full min-h-dvh bg-paper text-ink px-6 sm:px-14 lg:px-24 pt-12 pb-28 flex flex-col gap-8 font-sans">
      {/* ── TOP HEADER ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-medium text-ink font-display">
              Audit Archive & Case Vault
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-pill bg-paper-2 text-obsidian-teal border border-rule num">
              {incidents.length} records
            </span>
          </div>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Audit trail and multi-agent consensus verdicts
          </p>
        </div>

        {/* Search & Refresh */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search incident ID, IP, or CVE…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-paper-2 border border-rule rounded-well pl-9 pr-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-accent outline-none w-64"
            />
          </div>

          <button
            onClick={() => {
              cyberAudio.tactileClick();
              fetchIncidents();
            }}
            aria-label="Refresh records"
            className="p-2 rounded-well border border-rule bg-paper-2 hover:bg-paper-3 text-ink-muted hover:text-ink transition-colors cursor-pointer"
            title="Refresh Records"
          >
            <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* ── DATA TABLE ── */}
      <div className="bg-paper-2 border border-rule rounded-well overflow-x-auto">
        <table className="w-full text-left text-xs font-sans">
          <thead className="bg-paper text-ink-muted font-medium border-b border-rule">
            <tr>
              <th className="px-6 py-3.5">Incident ID</th>
              <th className="px-6 py-3.5">Severity</th>
              <th className="px-6 py-3.5">Consensus</th>
              <th className="px-6 py-3.5">Root cause summary</th>
              <th className="px-6 py-3.5">Timestamp</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule text-ink">
            {filteredIncidents.map((inc) => (
              <tr
                key={inc.id}
                onClick={() => {
                  cyberAudio.tactileClick();
                  setSelectedIncident(inc);
                }}
                className="hover:bg-paper-3 cursor-pointer transition-colors"
              >
                <td className="px-6 py-4 font-mono font-medium text-ink">
                  {inc.id}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded text-xs font-mono ${
                      inc.severity === 'CRITICAL'
                        ? 'bg-paper-3 text-obsidian-red border border-rule'
                        : 'bg-paper-3 text-obsidian-amber border border-rule'
                    }`}
                  >
                    {inc.severity}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-obsidian-teal num">
                  {inc.confidence_score <= 1
                    ? Math.round(inc.confidence_score * 100)
                    : Math.round(inc.confidence_score)}%
                </td>
                <td className="px-6 py-4 text-ink-muted max-w-md truncate">
                  {inc.root_cause}
                </td>
                <td className="px-6 py-4 font-mono text-ink-muted text-xs">
                  {new Date(inc.created_at).toLocaleString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <span className="text-obsidian-teal font-medium hover:underline transition-colors inline-flex items-center gap-1">
                    Inspect <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── FORENSIC AUTOPSY MODAL ── */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-paper/90">
          <div className="w-full max-w-2xl bg-paper-2 border border-rule rounded-card p-6 flex flex-col gap-5 text-ink">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-rule pb-3">
              <div className="flex items-center gap-3">
                <span className="text-base font-medium text-ink font-mono">
                  {selectedIncident.id}
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-mono bg-paper-3 text-obsidian-red border border-rule">
                  {selectedIncident.severity}
                </span>
                <span className="text-xs font-mono text-ink-muted num">
                  {selectedIncident.confidence_score <= 1
                    ? Math.round(selectedIncident.confidence_score * 100)
                    : Math.round(selectedIncident.confidence_score)}%
                </span>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                aria-label="Close modal"
                className="text-ink-muted hover:text-ink p-1 rounded-well cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Root Cause Summary */}
            <div>
              <span className="text-xs font-medium text-ink-muted block mb-1">
                Forensic summary
              </span>
              <p className="text-xs text-ink-2 leading-relaxed">
                {selectedIncident.root_cause}
              </p>
            </div>

            {/* Correlated Entities */}
            <div>
              <span className="text-xs font-medium text-ink-muted block mb-2">
                Correlated infrastructure indicators
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {Object.entries(selectedIncident.correlated_entities || {}).map(([key, val]) => (
                  <div key={key} className="bg-paper border border-rule p-2.5 rounded-well">
                    <span className="text-xs text-ink-muted block">{key}</span>
                    <span className="text-xs font-mono font-medium text-ink truncate block mt-0.5">
                      {String(val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Runbook Preview */}
            <div>
              <span className="text-xs font-medium text-ink-muted block mb-1">
                Containment script
              </span>
              <div className="bg-paper border border-rule rounded-well p-3 text-xs text-obsidian-teal font-mono overflow-x-auto max-h-36 leading-relaxed">
                {(selectedIncident.containment_commands || []).map((cmd, i) => (
                  <div key={i}>{cmd}</div>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex justify-end gap-3 pt-3 border-t border-rule">
              <button
                onClick={() => navigate(`/intelligence?incidentId=${selectedIncident.id}`)}
                className="kiln-btn-ghost text-xs whitespace-nowrap cursor-pointer"
              >
                View topology
              </button>
              <button
                onClick={() => navigate('/investigate')}
                className="kiln-btn-primary text-xs whitespace-nowrap cursor-pointer"
              >
                Open investigation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Incidents;
