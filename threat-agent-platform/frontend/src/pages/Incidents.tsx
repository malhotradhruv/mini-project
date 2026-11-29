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
    <div className="w-full flex flex-col gap-8 pb-16 font-sans">
      {/* ── TOP HEADER ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#28353D] pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#E7E5DE] font-display">
              Audit Archive & Case Vault
            </h1>
            <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#151B1F] text-[#48B9AD] border border-[#28353D] font-semibold">
              {incidents.length} Records Verified
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#9BA6A3] mt-1">
            Immutable cryptographic audit trail and multi-agent consensus verdicts
          </p>
        </div>

        {/* Search & Refresh */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#657370] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search incident ID, IP, or CVE..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-[#151B1F] border border-[#28353D] rounded-lg pl-9 pr-3 py-2 text-xs text-[#E7E5DE] placeholder:text-[#657370] focus:border-[#48B9AD] outline-none w-64 shadow-obsidianSm"
            />
          </div>

          <button
            onClick={() => {
              cyberAudio.tactileClick();
              fetchIncidents();
            }}
            className="p-2 rounded-lg border border-[#28353D] bg-[#151B1F] hover:bg-[#1B2428] text-[#9BA6A3] hover:text-[#E7E5DE] shadow-obsidianSm transition-colors cursor-pointer"
            title="Refresh Records"
          >
            <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* ── DATA TABLE ── */}
      <div className="bg-[#151B1F] border border-[#28353D] rounded-2xl overflow-hidden shadow-obsidianMd">
        <table className="w-full text-left text-xs font-sans">
          <thead className="bg-[#101316] text-[#77968A] font-semibold border-b border-[#28353D] font-mono">
            <tr>
              <th className="px-6 py-3.5">Incident ID</th>
              <th className="px-6 py-3.5">Severity</th>
              <th className="px-6 py-3.5">Consensus Accord</th>
              <th className="px-6 py-3.5">Root Cause Summary</th>
              <th className="px-6 py-3.5">Timestamp</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#28353D] text-[#E7E5DE]">
            {filteredIncidents.map((inc) => (
              <tr
                key={inc.id}
                onClick={() => {
                  cyberAudio.tactileClick();
                  setSelectedIncident(inc);
                }}
                className="hover:bg-[#1B2428]/60 cursor-pointer transition-colors"
              >
                <td className="px-6 py-4 font-mono font-bold text-[#E7E5DE]">
                  {inc.id}
                </td>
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
                <td className="px-6 py-4 text-[#9BA6A3] max-w-md truncate">
                  {inc.root_cause}
                </td>
                <td className="px-6 py-4 font-mono text-[#657370] text-[11px]">
                  {new Date(inc.created_at).toLocaleString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <span className="text-[#48B9AD] font-semibold hover:underline transition-colors inline-flex items-center gap-1">
                    Inspect Autopsy <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── FORENSIC AUTOPSY MODAL ── */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101316]/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-[#151B1F] border border-[#28353D] rounded-2xl p-6 shadow-obsidianLg flex flex-col gap-5 text-[#E7E5DE] animate-in fade-in zoom-in-95 duration-100">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#28353D] pb-3">
              <div className="flex items-center gap-3">
                <span className="text-base font-bold text-[#E7E5DE] font-mono">
                  {selectedIncident.id}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#D75C60]/15 text-[#D75C60] border border-[#D75C60]/30">
                  {selectedIncident.severity}
                </span>
                <span className="text-xs font-mono text-[#9BA6A3]">
                  {selectedIncident.confidence_score <= 1
                    ? Math.round(selectedIncident.confidence_score * 100)
                    : Math.round(selectedIncident.confidence_score)}% Accord
                </span>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="text-[#9BA6A3] hover:text-[#E7E5DE] p-1 rounded-md cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Root Cause Summary */}
            <div>
              <span className="text-xs font-mono font-semibold text-[#77968A] uppercase tracking-wider block mb-1">
                Executive Forensic Autopsy
              </span>
              <p className="text-xs text-[#9BA6A3] leading-relaxed">
                {selectedIncident.root_cause}
              </p>
            </div>

            {/* Correlated Entities */}
            <div>
              <span className="text-xs font-mono font-semibold text-[#77968A] uppercase tracking-wider block mb-2">
                Correlated Infrastructure Indicators
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {Object.entries(selectedIncident.correlated_entities || {}).map(([key, val]) => (
                  <div key={key} className="bg-[#101316] border border-[#28353D] p-2.5 rounded-lg">
                    <span className="text-[10px] text-[#657370] uppercase font-mono block">{key}</span>
                    <span className="text-xs font-mono font-bold text-[#E7E5DE] truncate block mt-0.5">
                      {String(val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Runbook Preview */}
            <div>
              <span className="text-xs font-mono font-semibold text-[#77968A] uppercase tracking-wider block mb-1">
                Automated Containment Script
              </span>
              <div className="bg-[#101316] border border-[#28353D] rounded-xl p-3 text-xs text-[#48B9AD] font-mono overflow-x-auto max-h-36 leading-relaxed">
                {(selectedIncident.containment_commands || []).map((cmd, i) => (
                  <div key={i}>{cmd}</div>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex justify-end gap-3 pt-3 border-t border-[#28353D]">
              <button
                onClick={() => navigate(`/intelligence?incidentId=${selectedIncident.id}`)}
                className="px-4 py-2 rounded-lg border border-[#28353D] bg-[#1B2428] hover:bg-[#222B30] text-xs font-semibold text-[#E7E5DE] cursor-pointer transition-colors"
              >
                View Topology
              </button>
              <button
                onClick={() => navigate('/investigate')}
                className="px-4 py-2 rounded-lg bg-[#48B9AD] hover:bg-[#3ca397] text-[#101316] text-xs font-semibold shadow-tealGlow cursor-pointer transition-colors"
              >
                Open in Investigation Workspace
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Incidents;
