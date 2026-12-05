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
  isOpen?: boolean;
  onClose: () => void;
}

export const MitreMatrixModal: React.FC<MitreMatrixModalProps> = ({ isOpen = true, onClose }) => {
  const [selectedTech, setSelectedTech] = useState<MitreTechniqueInfo | null>(
    MITRE_TACTIC_COLUMNS[0].techniques[0]
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-paper/90 flex items-center justify-center p-4 font-sans"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-paper-2 border border-rule rounded-card overflow-hidden flex flex-col max-h-[88dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-rule">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-well bg-paper-3 text-obsidian-red border border-rule">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-base font-medium text-ink font-display">
                  MITRE ATT&CK Enterprise Matrix
                </h3>
                <span className="px-2 py-0.5 rounded-pill text-xs bg-paper-3 text-obsidian-red border border-rule num">
                  7 active
                </span>
              </div>
              <span className="text-xs text-ink-muted">
                Adversarial trajectory mapping synthesized by Quad specialists
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="p-1.5 rounded-well text-ink-muted hover:text-ink transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Matrix Grid Columns */}
        <div className="p-6 overflow-x-auto overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3 min-w-[750px]">
            {MITRE_TACTIC_COLUMNS.map((col) => (
              <div key={col.id} className="space-y-2">
                <div className="p-2.5 rounded-well bg-paper border border-rule text-center">
                  <span className="text-xs font-mono text-ink-muted block">
                    {col.id}
                  </span>
                  <span className="text-xs font-medium text-ink block truncate">
                    {col.name}
                  </span>
                </div>

                <div className="space-y-2">
                  {col.techniques.map((tech) => {
                    const isSelected = selectedTech?.id === tech.id;
                    return (
                      <button
                        key={tech.id}
                        type="button"
                        onClick={() => {
                          cyberAudio.tactileClick();
                          setSelectedTech(tech);
                        }}
                        className={`w-full p-3 rounded-well text-left border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-paper-3 border-accent'
                            : 'bg-paper border-rule hover:bg-paper-3'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span
                            className={`text-xs font-mono font-medium ${
                              isSelected ? 'text-obsidian-teal' : 'text-ink'
                            }`}
                          >
                            {tech.id}
                          </span>
                          <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-paper-3 text-obsidian-red border border-rule">
                            {tech.confidence}%
                          </span>
                        </div>
                        <span className="text-xs text-ink-muted block leading-tight">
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
            <div className="p-5 rounded-well bg-paper border border-rule space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-rule">
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-medium font-mono text-obsidian-teal">{selectedTech.id}</span>
                  <span className="text-sm font-medium text-ink font-display">{selectedTech.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-paper-2 text-ink-muted border border-rule">
                    Tactic: {selectedTech.tactic}
                  </span>
                </div>
                <span className="text-xs text-obsidian-teal font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-obsidian-teal" />
                  Correlated by Quad Swarm
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                <div className="p-4 rounded-well bg-paper-2 border border-rule space-y-1.5">
                  <span className="text-xs font-medium text-ink-muted block">
                    Forensic evidence and signature
                  </span>
                  <p className="text-ink-2 leading-relaxed">
                    {selectedTech.evidence}
                  </p>
                </div>

                <div className="p-4 rounded-well bg-paper-2 border border-rule space-y-1.5">
                  <span className="text-xs font-medium text-obsidian-teal block">
                    Containment directive
                  </span>
                  <code className="text-ink font-mono text-xs block leading-relaxed bg-paper p-2.5 rounded-well border border-rule">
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
