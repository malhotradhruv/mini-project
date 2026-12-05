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
import MitreMatrixModal from '../components/MitreMatrixModal';
import cyberAudio from '../utils/CyberSoundEngine';

// ── Obsidian Intelligence Custom ReactFlow Nodes ──────────────────────────────

const VectorNode = ({ data }: { data: any }) => (
  <div className="px-4 py-3.5 rounded-well border border-rule bg-paper-2 text-ink min-w-[260px] hover:border-obsidian-amber transition-colors">
    <Handle type="target" position={Position.Top} className="!bg-obsidian-amber !w-2.5 !h-2.5 !border-0" />
    <div className="flex items-center gap-2.5 pb-2.5 border-b border-rule mb-2.5">
      <div className="p-1.5 rounded-well bg-paper-3 text-obsidian-amber">
        <Mail className="w-4 h-4" />
      </div>
      <div>
        <span className="text-xs text-obsidian-amber block">
          Ingress vector
        </span>
        <span className="text-xs font-medium text-ink font-display">{data.label || 'Spearphishing Email'}</span>
      </div>
    </div>
    <div className="text-xs text-ink-muted space-y-1.5">
      <div className="flex justify-between">
        <span>Domain:</span>
        <span className="font-mono text-ink truncate max-w-[160px]">{data.domain || 'legit-payroll.com'}</span>
      </div>
      <div className="flex justify-between">
        <span>Payload:</span>
        <span className="font-mono text-obsidian-amber truncate max-w-[160px]">{data.payload || 'payroll_q3.xlsm'}</span>
      </div>
      <div className="flex justify-between pt-1 border-t border-rule">
        <span>Agent:</span>
        <span className="text-obsidian-teal font-medium">{data.agent}</span>
      </div>
    </div>
    <Handle type="source" position={Position.Bottom} className="!bg-obsidian-amber !w-2.5 !h-2.5 !border-0" />
  </div>
);

const ThreatActorNode = ({ data }: { data: any }) => (
  <div className="px-4 py-3.5 rounded-well border border-rule bg-paper-2 text-ink min-w-[260px] hover:border-obsidian-red transition-colors">
    <Handle type="target" position={Position.Top} className="!bg-obsidian-red !w-2.5 !h-2.5 !border-0" />
    <div className="flex items-center gap-2.5 pb-2.5 border-b border-rule mb-2.5">
      <div className="p-1.5 rounded-well bg-paper-3 text-obsidian-red">
        <Zap className="w-4 h-4" />
      </div>
      <div>
        <span className="text-xs text-obsidian-red block">
          Adversary C2 infrastructure
        </span>
        <span className="text-xs font-medium text-ink font-display">{data.label || 'Staging C2 Server'}</span>
      </div>
    </div>
    <div className="text-xs text-ink-muted space-y-1.5">
      <div className="flex justify-between">
        <span>C2 Host:</span>
        <span className="font-mono text-obsidian-red font-medium">{data.ip || '198.51.100.44'}</span>
      </div>
      <div className="flex justify-between">
        <span>Target:</span>
        <span className="font-mono text-ink">{data.target || '192.168.1.105'}</span>
      </div>
      <div className="flex justify-between pt-1 border-t border-rule">
        <span>Agent:</span>
        <span className="text-obsidian-teal font-medium">{data.agent}</span>
      </div>
    </div>
    <Handle type="source" position={Position.Bottom} className="!bg-obsidian-red !w-2.5 !h-2.5 !border-0" />
  </div>
);

const CveNode = ({ data }: { data: any }) => (
  <div className="px-4 py-3.5 rounded-well border border-rule bg-paper-2 text-ink min-w-[260px] hover:border-obsidian-sage transition-colors">
    <Handle type="target" position={Position.Top} className="!bg-obsidian-sage !w-2.5 !h-2.5 !border-0" />
    <div className="flex items-center gap-2.5 pb-2.5 border-b border-rule mb-2.5">
      <div className="p-1.5 rounded-well bg-paper-3 text-obsidian-sage">
        <ShieldAlert className="w-4 h-4" />
      </div>
      <div>
        <span className="text-xs text-obsidian-sage block">
          Exploited vulnerability
        </span>
        <span className="text-xs font-medium text-ink font-display">{data.label || 'CVE-2021-41773'}</span>
      </div>
    </div>
    <div className="text-xs text-ink-muted space-y-1.5">
      <div className="flex justify-between">
        <span>CVSS 3.1:</span>
        <span className="font-mono text-obsidian-red font-medium">9.8 Critical</span>
      </div>
      <div className="flex justify-between">
        <span>Service:</span>
        <span className="font-mono text-ink truncate max-w-[160px]">{data.service || 'Apache 2.4.49'}</span>
      </div>
      <div className="flex justify-between pt-1 border-t border-rule">
        <span>Agent:</span>
        <span className="text-obsidian-teal font-medium">{data.agent}</span>
      </div>
    </div>
    <Handle type="source" position={Position.Bottom} className="!bg-obsidian-sage !w-2.5 !h-2.5 !border-0" />
  </div>
);

const HostNode = ({ data }: { data: any }) => (
  <div className="px-4 py-3.5 rounded-well border border-rule bg-paper-2 text-ink min-w-[260px] hover:border-accent transition-colors">
    <Handle type="target" position={Position.Top} className="!bg-accent !w-2.5 !h-2.5 !border-0" />
    <div className="flex items-center gap-2.5 pb-2.5 border-b border-rule mb-2.5">
      <div className="p-1.5 rounded-well bg-paper-3 text-obsidian-teal">
        <Server className="w-4 h-4" />
      </div>
      <div>
        <span className="text-xs text-obsidian-teal block">
          Compromised host
        </span>
        <span className="text-xs font-medium text-ink font-display">{data.label || 'edge-proxy-01'}</span>
      </div>
    </div>
    <div className="text-xs text-ink-muted space-y-1.5">
      <div className="flex justify-between">
        <span>Internal IP:</span>
        <span className="font-mono text-obsidian-teal font-medium">{data.ip || '192.168.1.105'}</span>
      </div>
      <div className="flex justify-between">
        <span>Privilege:</span>
        <span className="text-obsidian-red font-medium">Root Injected</span>
      </div>
      <div className="flex justify-between pt-1 border-t border-rule">
        <span>Agent:</span>
        <span className="text-obsidian-teal font-medium">{data.agent}</span>
      </div>
    </div>
    <Handle type="source" position={Position.Bottom} className="!bg-accent !w-2.5 !h-2.5 !border-0" />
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
    position: { x: 40, y: 40 },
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
    position: { x: 420, y: 40 },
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
    position: { x: 40, y: 310 },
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
    position: { x: 420, y: 310 },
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

  const [viewMode, setViewMode] = useState<'graph' | 'matrix'>('graph');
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
    <div className="h-dvh w-full bg-paper text-ink flex flex-col overflow-hidden pb-24">
      {/* ── NON-OVERLAPPING TOP HEADER ── */}
      <header className="shrink-0 z-20 px-6 sm:px-8 py-4 bg-paper-2 border-b border-rule flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-ink-muted num">
            {incidentId} (4 nodes, 3 vectors)
          </div>
          <h1 className="font-display text-2xl font-medium text-ink mt-0.5">
            Threat Intelligence
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="bg-paper border border-rule rounded-full p-1 flex items-center gap-1">
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                setViewMode('graph');
              }}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                viewMode === 'graph'
                  ? 'bg-accent text-accent-ink font-medium'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Attack Graph
            </button>
            <button
              onClick={() => {
                cyberAudio.tactileClick();
                setViewMode('matrix');
              }}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                viewMode === 'matrix'
                  ? 'bg-accent text-accent-ink font-medium'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Entity Matrix
            </button>
          </div>

          <button
            onClick={() => {
              cyberAudio.tactileClick();
              setShowMitreModal(true);
            }}
            className="kiln-btn-ghost !min-h-[38px] !px-4 text-xs flex items-center gap-2 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-obsidian-teal" />
            <span className="hidden sm:inline">MITRE ATT&CK</span>
          </button>
        </div>
      </header>

      {/* ── MAIN WORKSPACE: CANVAS + DOCKED INSPECTOR ── */}
      <div className="flex-1 min-h-0 flex">
        <div className="flex-1 min-w-0 relative">
          {viewMode === 'matrix' ? (
            <div className="h-full w-full overflow-y-auto py-8 pb-28 px-6 sm:px-10 bg-paper">
              <div className="max-w-5xl mx-auto kiln-well overflow-hidden">
                <div className="px-6 py-4 border-b border-rule flex items-center justify-between">
                  <h2 className="font-display text-xl text-ink">Extracted entity matrix</h2>
                  <span className="text-xs text-ink-muted num">{nodes.length} nodes</span>
                </div>
                <div className="divide-y divide-rule">
                  {nodes.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => setSelectedNode(n)}
                      className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-paper-3 transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="text-sm font-medium text-ink">{String(n.data?.label || n.id)}</div>
                        <div className="text-xs text-ink-muted mt-0.5">{String(n.data?.agent || '')}</div>
                      </div>
                      <span className="text-xs font-mono text-obsidian-teal">
                        {Array.isArray(n.data?.ioc) ? String(n.data.ioc[0] || n.id) : n.id}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              nodeTypes={nodeTypes}
              onNodeClick={onNodeClick}
              fitView
              fitViewOptions={{ padding: 0.25 }}
              proOptions={{ hideAttribution: true }}
              className="bg-paper"
            >
              <Background color="var(--color-rule)" gap={28} size={1} />
              <Controls className="!bottom-4 !left-4" />
            </ReactFlow>
          )}
        </div>

        {/* ── DOCKED CONTEXTUAL NODE INSPECTOR (NO OVERLAP) ── */}
        {selectedNode && (
          <aside className="w-80 lg:w-96 shrink-0 border-l border-rule bg-paper-2 p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-rule pb-3.5">
                <span className="text-xs font-medium text-obsidian-teal">
                  Node telemetry
                </span>
                <button
                  onClick={() => setSelectedNode(null)}
                  aria-label="Close inspector"
                  className="w-7 h-7 rounded-full hover:bg-paper-3 text-ink-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer"
                  title="Close Inspector (ESC)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <h3 className="text-xl font-medium text-ink font-display">
                  {selectedNode.data?.label}
                </h3>
                <p className="text-sm text-ink-2 mt-2 leading-relaxed">
                  {selectedNode.data?.details}
                </p>
              </div>

              <div className="border-t border-rule pt-4 text-xs space-y-2.5 text-ink-muted">
                <div className="flex justify-between">
                  <span>Investigator</span>
                  <span className="text-obsidian-teal font-medium">{selectedNode.data?.agent}</span>
                </div>
                {selectedNode.data?.ip && (
                  <div className="flex justify-between">
                    <span>Host target</span>
                    <span className="text-ink font-mono">{selectedNode.data?.ip}</span>
                  </div>
                )}
              </div>

              {selectedNode.data?.ioc && (
                <div className="space-y-2 border-t border-rule pt-4">
                  <span className="text-xs font-medium text-ink-muted block">
                    Discovered indicators
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {selectedNode.data.ioc.map((item: string, idx: number) => (
                      <button
                        key={idx}
                        onClick={() => handleCopyIoc(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-paper-3 hover:bg-paper border border-rule text-xs font-mono text-ink cursor-pointer transition-colors"
                      >
                        <span className="truncate max-w-[200px]">{item}</span>
                        {copiedIoc === item ? (
                          <Check className="w-3 h-3 text-obsidian-teal" />
                        ) : (
                          <Copy className="w-3 h-3 text-ink-muted" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-rule mt-6">
              <button
                onClick={() => {
                  showToast('success', 'Context Transferred', 'Opening node in Threat Investigation');
                  navigate('/investigate');
                }}
                className="w-full kiln-btn-primary text-xs whitespace-nowrap cursor-pointer"
              >
                <span>Open in investigation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>
        )}
      </div>

      {showMitreModal && <MitreMatrixModal isOpen={showMitreModal} onClose={() => setShowMitreModal(false)} />}
    </div>
  );
}
