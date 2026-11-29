import React, { useState, useEffect } from 'react';
import { ShieldAlert, X, CheckCircle2, ChevronRight, Zap, Layers } from 'lucide-react';
import cyberAudio from '../utils/CyberSoundEngine';

interface MitreTechniqueInfo {
  id: string;
  name: string;
  tactic: string;
  status: 'DETECTED' | 'MITIGATED' | 'MONITORED';
  confidence: number;
  evidence: string;
  containment: string;
}

const MITRE_TACTIC_COLUMNS: { name: string; id: string; techniques: MitreTechniqueInfo[] }[] = [
  {
    name: 'Initial Access',
    id: 'TA0001',
    techniques: [
      {
        id: 'T1566.002',
        name: 'Spearphishing Link',
        tactic: 'Initial Access',
        status: 'DETECTED',
        confidence: 96,
        evidence: 'Urgent Q3 payroll directives email serving weaponized XLSM staging payload via 198.51.100.44',
        containment: 'DNS sinkhole domain & quarantine inbound mail delivery via SMTP filter rule.',
      },
      {
        id: 'T1190',
        name: 'Exploit Public-Facing App',
        tactic: 'Initial Access',
        status: 'DETECTED',
        confidence: 98,
        evidence: 'Apache 2.4.49 path traversal exploit against edge proxy: GET /icons/.%2e/%2e%2e/etc/passwd (CVE-2021-41773)',
        containment: 'Immediate patch upgrade to Apache httpd >= 2.4.51 and block /icons/ directory traversal in mod_security.',
      },
    ],
  },
  {
    name: 'Execution',
    id: 'TA0002',
    techniques: [
      {
        id: 'T1204.002',
        name: 'Malicious File Execution',
        tactic: 'Execution',
        status: 'DETECTED',
        confidence: 92,
        evidence: 'payroll_update_q3.xlsm macro auto-invoked secondary staging payload curl script',
        containment: 'Disable Office macro execution via Group Policy and isolate host filesystem.',
      },
      {
        id: 'T1059.004',
        name: 'Unix Shell Execution',
        tactic: 'Execution',
        status: 'DETECTED',
        confidence: 95,
        evidence: 'Spawned root interactive shell /bin/bash on pts/2 from edge-proxy instance',
        containment: 'pkill -9 -u root -t pts/2; terminate unauthorized shell session.',
      },
    ],
  },
  {
    name: 'Persistence',
    id: 'TA0003',
    techniques: [
      {
        id: 'T1098.004',
        name: 'SSH Authorized Keys Injection',
        tactic: 'Persistence',
        status: 'DETECTED',
        confidence: 97,
        evidence: 'Attacker appended rogue RSA public key into /root/.ssh/authorized_keys via echo pipe',
        containment: 'Revoke and wipe authorized_keys; rotate administrative root certificates across subnet.',
      },
    ],
  },
  {
    name: 'Privilege Escalation',
    id: 'TA0004',
    techniques: [
      {
        id: 'T1068',
        name: 'Exploitation for Privilege Escalation',
        tactic: 'Privilege Escalation',
        status: 'DETECTED',
        confidence: 94,
        evidence: 'sudo command execution without tty credential challenge for curl binary',
        containment: 'Audit /etc/sudoers NOPASSWD directives and revoke unauthorized wheel group members.',
      },
    ],
  },
  {
    name: 'Command & Control',
    id: 'TA0011',
    techniques: [
      {
        id: 'T1071.001',
        name: 'Web Protocols (HTTP/HTTPS)',
        tactic: 'Command & Control',
        status: 'DETECTED',
        confidence: 98,
        evidence: 'Periodic beacon heartbeat outbound to 198.51.100.44:80 receiving tasking directives',
        containment: 'Egress firewall null-route rule: iptables -A OUTPUT -d 198.51.100.44 -j DROP.',
      },
    ],
  },
];

interface MitreMatrixModalProps {
  onClose: () => void;
}

export const MitreMatrixModal: React.FC<MitreMatrixModalProps> = ({ onClose }) => {
  const [selectedTech, setSelectedTech] = useState<MitreTechniqueInfo | null>(
    MITRE_TACTIC_COLUMNS[0].techniques[0]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#101316]/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-[#151B1F] border border-[#28353D] rounded-2xl shadow-obsidianLg overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#28353D]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#D75C60]/15 text-[#D75C60] border border-[#D75C60]/30">
              <ShieldAlert className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#E7E5DE] font-display">
                  MITRE ATT&CK Enterprise Matrix
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#D75C60]/15 text-[#D75C60] border border-[#D75C60]/30">
                  7 Techniques Active
                </span>
              </div>
              <span className="text-xs text-[#9BA6A3]">
                Automated adversarial trajectory mapping synthesized by Sentinel-AI specialists
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-[#9BA6A3] hover:text-[#E7E5DE] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Matrix Grid Columns */}
        <div className="p-6 overflow-x-auto overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3 min-w-[750px]">
            {MITRE_TACTIC_COLUMNS.map((col) => (
              <div key={col.id} className="space-y-2">
                <div className="p-2.5 rounded-xl bg-[#101316] border border-[#28353D] text-center">
                  <span className="text-[10px] font-mono text-[#77968A] font-semibold block uppercase">
                    {col.id}
                  </span>
                  <span className="text-xs font-bold text-[#E7E5DE] block truncate font-display">
                    {col.name}
                  </span>
                </div>

                <div className="space-y-2">
                  {col.techniques.map((tech) => {
                    const isSelected = selectedTech?.id === tech.id;
                    return (
                      <button
                        key={tech.id}
                        onClick={() => {
                          cyberAudio.tactileClick();
                          setSelectedTech(tech);
                        }}
                        className={`w-full p-3 rounded-xl text-left border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#1B2428] border-[#48B9AD] shadow-tealGlow'
                            : 'bg-[#101316] border-[#28353D] hover:border-[#34454F] hover:bg-[#1B2428]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={`text-[11px] font-mono font-bold ${
                              isSelected ? 'text-[#48B9AD]' : 'text-[#E7E5DE]'
                            }`}
                          >
                            {tech.id}
                          </span>
                          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded bg-[#D75C60]/15 text-[#D75C60] border border-[#D75C60]/30">
                            {tech.confidence}%
                          </span>
                        </div>
                        <span className="text-xs font-medium text-[#9BA6A3] block leading-tight">
                          {tech.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Technique Deep-Dive Inspector Deck */}
          {selectedTech && (
            <div className="p-5 rounded-2xl bg-[#101316] border border-[#28353D] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#28353D]">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold font-mono text-[#48B9AD]">{selectedTech.id}</span>
                  <span className="text-[#657370]">·</span>
                  <span className="text-sm font-bold text-[#E7E5DE] font-display">{selectedTech.name}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-[#1B2428] text-[#77968A] border border-[#28353D] font-mono">
                    Tactic: {selectedTech.tactic}
                  </span>
                </div>
                <span className="text-xs text-[#48B9AD] font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#48B9AD]" />
                  Correlated by Sentinel Swarm
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                <div className="p-4 rounded-xl bg-[#151B1F] border border-[#28353D] space-y-1.5">
                  <span className="text-xs font-mono font-semibold text-[#77968A] uppercase tracking-wide block">
                    Forensic Evidence & Signature
                  </span>
                  <p className="text-[#9BA6A3] leading-relaxed">
                    {selectedTech.evidence}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#151B1F] border border-[#28353D] space-y-1.5">
                  <span className="text-xs font-mono font-semibold text-[#48B9AD] uppercase tracking-wide block">
                    Automated Containment Directive
                  </span>
                  <code className="text-[#48B9AD] font-mono text-[11px] block leading-relaxed bg-[#101316] p-2.5 rounded-lg border border-[#28353D]">
                    {selectedTech.containment}
                  </code>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MitreMatrixModal;
