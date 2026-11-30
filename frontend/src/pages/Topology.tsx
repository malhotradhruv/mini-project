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
    <div className="relative h-screen w-full bg-[#0B0E11] text-[#ECEBE4] overflow-hidden">
      {/* ── FULL-BLEED VISUALIZATION CANVAS ── */}
      <div className="absolute inset-0 w-full h-full">
        {viewMode === 'globe' ? (
          <CyberThreatGlobe />
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            onNodeClick={onNodeClick}
            fitView
            className="bg-[#0B0E11]"
          >
            <Background color="#1E2830" gap={32} size={1} style={{ opacity: 0.65 }} />
            <Controls className="!bottom-24 !left-6" />
            <MiniMap
              nodeColor="#48B9AD"
              className="!bottom-24 !right-6 !bg-[#101418]/90 !border-white/10 !rounded-xl"
              maskColor="rgba(11, 14, 17, 0.85)"
            />
          </ReactFlow>
        )}
      </div>

      {/* ── FLOATING HEADER & MODE CONTROLS ── */}
      <header className="fixed top-0 left-0 right-0 z-20 px-6 sm:px-10 pt-6 flex flex-wrap items-center justify-between gap-4 pointer-events-none">
        <div className="pointer-events-auto">
          <div className="flex items-center gap-2.5 text-xs font-mono text-[#7CE8DF]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7CE8DF] animate-pulse" />
            <span>{incidentId} · 4 NODES · 3 VECTORS</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#ECEBE4] mt-0.5">
            Threat Intelligence
          </h1>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <div className="floating-glass rounded-full p-1 flex items-center gap-1">
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                setViewMode('graph');
              }}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer ${
                viewMode === 'graph'
                  ? 'bg-[#ECEBE4] text-[#0B0E11] font-semibold'
                  : 'text-[#8E9B99] hover:text-[#ECEBE4]'
              }`}
            >
              Attack Graph
            </button>
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                setViewMode('globe');
              }}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer ${
                viewMode === 'globe'
                  ? 'bg-[#ECEBE4] text-[#0B0E11] font-semibold'
                  : 'text-[#8E9B99] hover:text-[#ECEBE4]'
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
            className="floating-glass px-4 py-2 rounded-full text-xs font-medium text-[#ECEBE4] hover:border-[#48B9AD]/50 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#7CE8DF]" />
            <span className="hidden sm:inline">MITRE ATT&CK</span>
          </button>
        </div>
      </header>

      {/* ── FLOATING CONTEXTUAL NODE INSPECTOR ── */}
      {selectedNode && (
        <aside className="fixed right-4 top-20 bottom-24 w-[calc(100vw-2rem)] sm:w-96 z-30 floating-glass rounded-2xl p-6 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#48B9AD] animate-pulse" />
                <span className="text-[11px] font-mono text-[#7CE8DF] tracking-wider">
                  NODE TELEMETRY
                </span>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="w-7 h-7 rounded-full hover:bg-white/10 text-[#8E9B99] hover:text-[#ECEBE4] flex items-center justify-center transition-colors cursor-pointer"
                title="Close Inspector (ESC)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-[#ECEBE4] tracking-tight font-display">
                {selectedNode.data?.label}
              </h3>
              <p className="text-sm text-[#C8D0CE] mt-2 leading-relaxed font-light">
                {selectedNode.data?.details}
              </p>
            </div>

            <div className="border-t border-white/10 pt-4 text-xs space-y-2.5 text-[#8E9B99] font-mono">
              <div className="flex justify-between">
                <span>Investigator</span>
                <span className="text-[#48B9AD] font-semibold">{selectedNode.data?.agent}</span>
              </div>
              {selectedNode.data?.ip && (
                <div className="flex justify-between">
                  <span>Host Target</span>
                  <span className="text-[#ECEBE4]">{selectedNode.data?.ip}</span>
                </div>
              )}
            </div>

            {selectedNode.data?.ioc && (
              <div className="space-y-2 border-t border-white/10 pt-4">
                <span className="text-[11px] font-mono text-[#8E9B99] uppercase tracking-wider block">
                  Discovered Indicators
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedNode.data.ioc.map((item: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => handleCopyIoc(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-[#ECEBE4] cursor-pointer transition-colors"
                    >
                      <span className="truncate max-w-[200px]">{item}</span>
                      {copiedIoc === item ? (
                        <Check className="w-3 h-3 text-[#48B9AD]" />
                      ) : (
                        <Copy className="w-3 h-3 text-[#8E9B99]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-white/10 mt-6">
            <button
              onClick={() => {
                showToast('success', 'Context Transferred', 'Opening node in Spatial Investigation');
                navigate('/investigate');
              }}
              className="w-full py-3 rounded-full bg-[#ECEBE4] hover:bg-[#7CE8DF] text-[#0B0E11] font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Pivot to Spatial Investigation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      )}

      {showMitreModal && <MitreMatrixModal isOpen={showMitreModal} onClose={() => setShowMitreModal(false)} />}
    </div>
  );
}
