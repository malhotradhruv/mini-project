import React, { useState, useCallback, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  ShieldAlert,
  Server,
  Mail,
  Zap,
  Globe,
  Lock,
  Layers,
  X,
  ExternalLink,
  Activity,
  Terminal,
  RotateCw,
  Share2,
  Copy,
  Check,
  ArrowRight,
  Shield,
  Crosshair,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import CyberThreatGlobe from '../components/CyberThreatGlobe';
import MitreMatrixModal from '../components/MitreMatrixModal';
import cyberAudio from '../utils/CyberSoundEngine';

// ── Obsidian Intelligence Custom ReactFlow Nodes ──────────────────────────────

const VectorNode = ({ data }: { data: any }) => (
  <div className="px-4 py-3.5 rounded-xl border border-[#D59A54]/40 bg-[#151B1F] text-[#E7E5DE] min-w-[260px] shadow-obsidianMd hover:border-[#D59A54] transition-all">
    <Handle type="target" position={Position.Top} className="!bg-[#D59A54] !w-2.5 !h-2.5 !border-0" />
    <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#28353D] mb-2.5">
      <div className="p-1.5 rounded-lg bg-[#D59A54]/15 text-[#D59A54]">
        <Mail className="w-4 h-4" />
      </div>
      <div>
        <span className="text-[10px] font-mono text-[#D59A54] font-semibold tracking-wider block">
          INGRESS VECTOR
        </span>
        <span className="text-xs font-bold text-[#E7E5DE] font-display">{data.label || 'Spearphishing Email'}</span>
      </div>
    </div>
    <div className="text-[11px] font-mono text-[#9BA6A3] space-y-1.5">
      <div className="flex justify-between">
        <span className="text-[#657370]">Domain:</span>
        <span className="text-[#E7E5DE] truncate max-w-[160px]">{data.domain || 'legit-payroll.com'}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-[#657370]">Payload:</span>
        <span className="text-[#D59A54] truncate max-w-[160px]">{data.payload || 'payroll_q3.xlsm'}</span>
      </div>
      <div className="flex justify-between pt-1 border-t border-[#28353D]/60">
        <span className="text-[#657370]">Agent:</span>
        <span className="text-[#48B9AD] font-semibold">{data.agent}</span>
      </div>
    </div>
    <Handle type="source" position={Position.Bottom} className="!bg-[#D59A54] !w-2.5 !h-2.5 !border-0" />
  </div>
);

const ThreatActorNode = ({ data }: { data: any }) => (
  <div className="px-4 py-3.5 rounded-xl border border-[#D75C60]/40 bg-[#151B1F] text-[#E7E5DE] min-w-[260px] shadow-obsidianMd hover:border-[#D75C60] transition-all">
    <Handle type="target" position={Position.Top} className="!bg-[#D75C60] !w-2.5 !h-2.5 !border-0" />
    <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#28353D] mb-2.5">
      <div className="p-1.5 rounded-lg bg-[#D75C60]/15 text-[#D75C60]">
        <Zap className="w-4 h-4" />
      </div>
      <div>
        <span className="text-[10px] font-mono text-[#D75C60] font-semibold tracking-wider block">
          ADVERSARY C2 INFRASTRUCTURE
        </span>
        <span className="text-xs font-bold text-[#E7E5DE] font-display">{data.label || 'Staging C2 Server'}</span>
      </div>
    </div>
    <div className="text-[11px] font-mono text-[#9BA6A3] space-y-1.5">
      <div className="flex justify-between">
        <span className="text-[#657370]">C2 Host:</span>
        <span className="text-[#D75C60] font-bold">{data.ip || '198.51.100.44'}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-[#657370]">Target:</span>
        <span className="text-[#E7E5DE]">{data.target || '192.168.1.105'}</span>
      </div>
      <div className="flex justify-between pt-1 border-t border-[#28353D]/60">
        <span className="text-[#657370]">Agent:</span>
        <span className="text-[#48B9AD] font-semibold">{data.agent}</span>
      </div>
    </div>
    <Handle type="source" position={Position.Bottom} className="!bg-[#D75C60] !w-2.5 !h-2.5 !border-0" />
  </div>
);

const CveNode = ({ data }: { data: any }) => (
  <div className="px-4 py-3.5 rounded-xl border border-[#77968A]/40 bg-[#151B1F] text-[#E7E5DE] min-w-[260px] shadow-obsidianMd hover:border-[#77968A] transition-all">
    <Handle type="target" position={Position.Top} className="!bg-[#77968A] !w-2.5 !h-2.5 !border-0" />
    <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#28353D] mb-2.5">
      <div className="p-1.5 rounded-lg bg-[#77968A]/15 text-[#77968A]">
        <ShieldAlert className="w-4 h-4" />
      </div>
      <div>
        <span className="text-[10px] font-mono text-[#77968A] font-semibold tracking-wider block">
          EXPLOITED VULNERABILITY
        </span>
        <span className="text-xs font-bold text-[#E7E5DE] font-display">{data.label || 'CVE-2021-41773'}</span>
      </div>
    </div>
    <div className="text-[11px] font-mono text-[#9BA6A3] space-y-1.5">
      <div className="flex justify-between">
        <span className="text-[#657370]">CVSS 3.1:</span>
        <span className="text-[#D75C60] font-bold">9.8 Critical</span>
      </div>
      <div className="flex justify-between">
        <span className="text-[#657370]">Service:</span>
        <span className="text-[#E7E5DE] truncate max-w-[160px]">{data.service || 'Apache 2.4.49'}</span>
      </div>
      <div className="flex justify-between pt-1 border-t border-[#28353D]/60">
        <span className="text-[#657370]">Agent:</span>
        <span className="text-[#48B9AD] font-semibold">{data.agent}</span>
      </div>
    </div>
    <Handle type="source" position={Position.Bottom} className="!bg-[#77968A] !w-2.5 !h-2.5 !border-0" />
  </div>
);

const HostNode = ({ data }: { data: any }) => (
  <div className="px-4 py-3.5 rounded-xl border border-[#48B9AD]/40 bg-[#151B1F] text-[#E7E5DE] min-w-[260px] shadow-obsidianMd hover:border-[#48B9AD] transition-all">
    <Handle type="target" position={Position.Top} className="!bg-[#48B9AD] !w-2.5 !h-2.5 !border-0" />
    <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#28353D] mb-2.5">
      <div className="p-1.5 rounded-lg bg-[#48B9AD]/15 text-[#48B9AD]">
        <Server className="w-4 h-4" />
      </div>
      <div>
        <span className="text-[10px] font-mono text-[#48B9AD] font-semibold tracking-wider block">
          COMPROMISED HOST
        </span>
        <span className="text-xs font-bold text-[#E7E5DE] font-display">{data.label || 'edge-proxy-01'}</span>
      </div>
    </div>
    <div className="text-[11px] font-mono text-[#9BA6A3] space-y-1.5">
      <div className="flex justify-between">
        <span className="text-[#657370]">Internal IP:</span>
        <span className="text-[#48B9AD] font-bold">{data.ip || '192.168.1.105'}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-[#657370]">Privilege:</span>
        <span className="text-[#D75C60] font-semibold">Root Injected</span>
      </div>
      <div className="flex justify-between pt-1 border-t border-[#28353D]/60">
        <span className="text-[#657370]">Agent:</span>
        <span className="text-[#48B9AD] font-semibold">{data.agent}</span>
      </div>
    </div>
    <Handle type="source" position={Position.Bottom} className="!bg-[#48B9AD] !w-2.5 !h-2.5 !border-0" />
  </div>
);

const nodeTypes = {
  vector: VectorNode,
  actor: ThreatActorNode,
  cve: CveNode,
  host: HostNode,
};

const INITIAL_NODES: Node[] = [
  {
    id: '1',
    type: 'vector',
    position: { x: 40, y: 50 },
    data: {
      label: 'Spearphishing Email',
      domain: 'legit-payroll-portal.com',
      payload: 'payroll_update_q3.xlsm',
      agent: 'Email Hunter',
      details: 'Macro-embedded spreadsheet attachment sent to sarah.connor@defense.corp. Auto-executes staging curl command.',
      ioc: ['legit-payroll-portal.com', 'payroll_update_q3.xlsm', 'SHA256: 4e8f7a...390b'],
    },
  },
  {
    id: '2',
    type: 'actor',
    position: { x: 380, y: 50 },
    data: {
      label: 'Adversary C2 Server',
      ip: '198.51.100.44:443',
      target: '192.168.1.105',
      agent: 'Network Recon',
      details: 'Active command-and-control server serving second-stage payloads and beacon callbacks. Matches Russian APT-29 infrastructure.',
      ioc: ['198.51.100.44', 'HTTPS Beaconing', 'Jitter: 45s'],
    },
  },
  {
    id: '3',
    type: 'cve',
    position: { x: 40, y: 280 },
    data: {
      label: 'CVE-2021-41773',
      service: 'Apache httpd 2.4.49',
      agent: 'Log Forensics',
      details: 'Apache path traversal exploit query detected: GET /icons/.%2e/%2e%2e/%2e%2e/%2e%2e/etc/passwd. Root access confirmed.',
      ioc: ['CVE-2021-41773', 'CVSS 9.8', '/icons/.%2e/etc/passwd'],
    },
  },
  {
    id: '4',
    type: 'host',
    position: { x: 380, y: 280 },
    data: {
      label: 'edge-proxy-01',
      ip: '192.168.1.105',
      agent: 'Coordinator Swarm',
      details: 'Compromised Linux edge proxy. Root public key injected into /root/.ssh/authorized_keys. Staged for SOAR containment.',
      ioc: ['192.168.1.105', 'Port 22 SSH', 'Port 80 HTTPD', 'Rogue Key Injected'],
    },
  },
];

const INITIAL_EDGES: Edge[] = [
  {
    id: 'e1-2',
    source: '1',
    target: '2',
    animated: true,
    style: { stroke: '#D59A54', strokeWidth: 2 },
  },
  {
    id: 'e2-4',
    source: '2',
    target: '4',
    animated: true,
    style: { stroke: '#D75C60', strokeWidth: 2 },
  },
  {
    id: 'e3-4',
    source: '3',
    target: '4',
    animated: true,
    style: { stroke: '#48B9AD', strokeWidth: 2 },
  },
];

export default function Topology() {
  const [searchParams] = useSearchParams();
  const incidentIdParam = searchParams.get('incidentId');
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState<'graph' | 'globe'>('graph');
  const [nodes, , onNodesChange] = useNodesState(INITIAL_NODES);
  const [edges, , onEdgesChange] = useEdgesState(INITIAL_EDGES);
  const [selectedNode, setSelectedNode] = useState<any | null>(INITIAL_NODES[0]);
  const [showMitreModal, setShowMitreModal] = useState(false);
  const [copiedIoc, setCopiedIoc] = useState<string | null>(null);

  const incidentId = incidentIdParam || 'INC-2026-98124';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showMitreModal) setShowMitreModal(false);
        else if (selectedNode) setSelectedNode(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showMitreModal, selectedNode]);

  const onNodeClick = useCallback((_: any, node: Node) => {
    cyberAudio.tactileClick();
    setSelectedNode(node);
  }, []);

  const handleCopyIoc = (ioc: string) => {
    navigator.clipboard.writeText(ioc);
    setCopiedIoc(ioc);
    cyberAudio.tactileClick();
    showToast('info', 'Copied to Clipboard', ioc);
    setTimeout(() => setCopiedIoc(null), 2000);
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-16 font-sans">
      {/* ── TOP HEADER ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#28353D] pb-5">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#E7E5DE] font-display">
              Threat Intelligence & Topology
            </h1>
            <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#151B1F] text-[#48B9AD] border border-[#28353D] font-semibold">
              {incidentId}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#9BA6A3] mt-1 font-sans">
            Correlated attack path topology, MITRE ATT&CK attribution, and 3D ballistic radar telemetry
          </p>
        </div>

        {/* View Mode & MITRE ATT&CK Triggers */}
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-[#28353D] bg-[#151B1F] p-1 shadow-obsidianSm">
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                setViewMode('graph');
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                viewMode === 'graph'
                  ? 'bg-[#1B2428] text-[#48B9AD] border border-[#28353D] shadow-obsidianSm'
                  : 'text-[#9BA6A3] hover:text-[#E7E5DE]'
              }`}
            >
              Attack Path Graph
            </button>
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                setViewMode('globe');
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                viewMode === 'globe'
                  ? 'bg-[#1B2428] text-[#48B9AD] border border-[#28353D] shadow-obsidianSm'
                  : 'text-[#9BA6A3] hover:text-[#E7E5DE]'
              }`}
            >
              3D Ballistic Radar
            </button>
          </div>

          <button
            onClick={() => {
              cyberAudio.tactileClick();
              setShowMitreModal(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#28353D] bg-[#151B1F] hover:bg-[#1B2428] text-xs font-semibold text-[#E7E5DE] transition-all shadow-obsidianSm cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#48B9AD]" />
            <span>MITRE ATT&CK Matrix</span>
          </button>
        </div>
      </div>

      {/* ── 4 SUMMARY METRIC PILLS ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#151B1F] border border-[#28353D] rounded-xl p-4 shadow-obsidianSm">
          <span className="text-[10px] font-mono text-[#77968A] uppercase tracking-wider block">Correlation Graph</span>
          <span className="text-base font-bold text-[#E7E5DE] font-mono mt-1 block">4 Nodes · 3 Vectors</span>
        </div>
        <div className="bg-[#151B1F] border border-[#28353D] rounded-xl p-4 shadow-obsidianSm">
          <span className="text-[10px] font-mono text-[#77968A] uppercase tracking-wider block">Adversary Infrastructure</span>
          <span className="text-base font-bold text-[#D75C60] font-mono mt-1 block">198.51.100.44:443</span>
        </div>
        <div className="bg-[#151B1F] border border-[#28353D] rounded-xl p-4 shadow-obsidianSm">
          <span className="text-[10px] font-mono text-[#77968A] uppercase tracking-wider block">Active Vulnerability</span>
          <span className="text-base font-bold text-[#77968A] font-mono mt-1 block">CVE-2021-41773</span>
        </div>
        <div className="bg-[#151B1F] border border-[#28353D] rounded-xl p-4 shadow-obsidianSm">
          <span className="text-[10px] font-mono text-[#77968A] uppercase tracking-wider block">Impacted Perimeter Target</span>
          <span className="text-base font-bold text-[#48B9AD] font-mono mt-1 block">edge-proxy-01</span>
        </div>
      </div>

      {/* ── SELECTIVE DARK CANVAS VISUALIZATION STAGE (INTEGRATED SIDE-BY-SIDE DOCK) ── */}
      <div className="relative w-full rounded-2xl border border-[#28353D] bg-[#101316] overflow-hidden shadow-obsidianLg flex flex-col lg:flex-row min-h-[580px]">
        {/* Left Visualization Canvas */}
        <div className="flex-1 relative min-h-[580px] w-full">
          {viewMode === 'globe' ? (
            <CyberThreatGlobe />
          ) : (
            <div className="w-full h-full min-h-[580px] relative">
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                nodeTypes={nodeTypes}
                onNodeClick={onNodeClick}
                fitView
                className="bg-[#101316]"
              >
                <Background color="#28353D" gap={28} size={1} style={{ opacity: 0.5 }} />
                <Controls className="!bg-[#151B1F] !border-[#28353D]" />
                <MiniMap
                  nodeColor="#48B9AD"
                  className="!bg-[#151B1F] !border-[#28353D]"
                  maskColor="rgba(16, 19, 22, 0.8)"
                />
              </ReactFlow>
            </div>
          )}
        </div>

        {/* Docked Side Inspector Deck (Never Overlaps Left Visualization) */}
        {selectedNode && (
          <div className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-[#28353D] bg-[#151B1F] p-6 flex flex-col justify-between text-[#E7E5DE] font-sans z-10 animate-in slide-in-from-right-4 duration-200">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#28353D] pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#48B9AD] animate-pulse" />
                  <span className="text-[11px] font-mono text-[#48B9AD] font-semibold tracking-wider">
                    FORENSIC NODE TELEMETRY
                  </span>
                </div>
                <button
                  onClick={() => setSelectedNode(null)}
                  className="text-[#9BA6A3] hover:text-[#E7E5DE] p-1 rounded-md transition-colors cursor-pointer"
                  title="Close Inspector (ESC)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <h3 className="text-base font-bold text-[#E7E5DE] tracking-tight font-display">
                  {selectedNode.data?.label}
                </h3>
                <p className="text-xs text-[#9BA6A3] mt-1.5 leading-relaxed">
                  {selectedNode.data?.details}
                </p>
              </div>

              <div className="border-t border-[#28353D] pt-3 text-xs space-y-2 text-[#9BA6A3] font-mono">
                <div className="flex justify-between">
                  <span className="text-[#657370]">Investigator:</span>
                  <span className="text-[#48B9AD] font-semibold">{selectedNode.data?.agent}</span>
                </div>
                {selectedNode.data?.ip && (
                  <div className="flex justify-between">
                    <span className="text-[#657370]">Host Target:</span>
                    <span className="text-[#E7E5DE] font-bold">{selectedNode.data?.ip}</span>
                  </div>
                )}
              </div>

              {/* IOC List with one-click copy */}
              {selectedNode.data?.ioc && (
                <div className="space-y-1.5 border-t border-[#28353D] pt-3">
                  <span className="text-[10px] font-mono text-[#77968A] uppercase tracking-wider block">
                    Discovered IOC Artifacts:
                  </span>
                  <div className="space-y-1">
                    {selectedNode.data.ioc.map((item: string, idx: number) => (
                      <div
                        key={idx}
                        onClick={() => handleCopyIoc(item)}
                        className="flex items-center justify-between p-2 rounded-lg bg-[#101316] border border-[#28353D] hover:border-[#48B9AD] text-xs font-mono text-[#E7E5DE] cursor-pointer transition-colors group"
                      >
                        <span className="truncate pr-2">{item}</span>
                        {copiedIoc === item ? (
                          <Check className="w-3.5 h-3.5 text-[#48B9AD] flex-shrink-0" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-[#657370] group-hover:text-[#48B9AD] flex-shrink-0" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#28353D] mt-6">
              <button
                onClick={() => {
                  showToast('success', 'Context Transferred', 'Loading node into Investigation Workspace');
                  navigate('/investigate');
                }}
                className="w-full py-2.5 rounded-lg bg-[#48B9AD] hover:bg-[#3ca397] text-[#101316] font-semibold text-xs transition-all shadow-tealGlow flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Pivot to Investigation Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MITRE ATT&CK Matrix Modal */}
      {showMitreModal && <MitreMatrixModal onClose={() => setShowMitreModal(false)} />}
    </div>
  );
}
