'use client';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { db, Funnel } from '@/lib/db/schema';
import { generateId } from '@/lib/db/repositories';
import {
  ReactFlow, Background, Controls, MiniMap, useNodesState, useEdgesState,
  addEdge, Connection, Node, Edge, Panel, Handle, Position
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { CommandBar } from '@/components/layout/command-bar';
import { Button } from '@/components/ui/button';
import { FUNNEL_NODE_TYPES, getNodeType } from '@/lib/engines/funnel-registry';
import { ArrowLeft, Save, Play, Menu, X } from 'lucide-react';
import { toast } from 'sonner';

type FunnelNodeData = {
  type: string;
  label: string;
  config: Record<string, any>;
  [key: string]: unknown;
};
type FunnelFlowNode = Node<FunnelNodeData>;

function CustomNode({ data, selected }: { data: FunnelNodeData; selected?: boolean }) {
  const config = getNodeType(data.type);
  const Icon = config?.icon || Play;
  return (
    <div className={'rounded-lg border-2 bg-bg-secondary px-3 py-2 shadow-lg min-w-[140px] sm:min-w-[160px] transition-all ' + (selected ? 'border-lime ring-2 ring-lime/30' : 'border-border')}>
      <Handle type="target" position={Position.Left} className="!bg-lime !w-2 !h-2" />
      <div className="flex items-center gap-2">
        <div className="rounded-md p-1.5" style={{ backgroundColor: (config?.color || '#888') + '22' }}>
          <Icon className="h-4 w-4" style={{ color: config?.color }} />
        </div>
        <div>
          <div className="text-xs font-semibold font-heading">{data.label}</div>
          <div className="text-[10px] text-text-secondary">{config?.label}</div>
        </div>
      </div>
      <Handle type="source" position={Position.Right} className="!bg-lime !w-2 !h-2" />
    </div>
  );
}

const nodeTypes = { custom: CustomNode };

export default function FunnelEditorPage() {
  const params = useParams();
  const router = useRouter();
  const funnelId = params.id as string;
  const [nodes, setNodes, onNodesChange] = useNodesState<FunnelFlowNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [funnel, setFunnel] = useState<Funnel | null>(null);
  const [selectedNode, setSelectedNode] = useState<FunnelFlowNode | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    db.funnels.get(funnelId).then((f) => {
      if (f) {
        setFunnel(f);
        setNodes(f.nodes.map((n): FunnelFlowNode => ({
          id: n.id, type: 'custom', position: n.position,
          data: { type: n.type, label: n.label, config: n.config || {} },
        })));
        setEdges(f.edges.map(e => ({
          id: e.id, source: e.source, target: e.target,
          label: e.label, animated: true,
        })));
      }
    });
  }, [funnelId, setNodes, setEdges]);

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge({ ...params, animated: true }, eds));
  }, [setEdges]);

  async function saveFunnel() {
    if (!funnel) return;
    const updated: Funnel = {
      ...funnel,
      nodes: nodes.map(n => ({ id: n.id, type: n.data.type, label: n.data.label, position: n.position, config: n.data.config || {} })),
      edges: edges.map(e => ({ id: e.id, source: e.source, target: e.target, label: typeof e.label === 'string' ? e.label : undefined })),
      updatedAt: Date.now(),
    };
    await db.funnels.put(updated);
    toast.success('Saqlandi');
  }

  function addNode(type: string) {
    const config = getNodeType(type);
    if (!config) return;
    const newNode: FunnelFlowNode = {
      id: generateId('nd'), type: 'custom',
      position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
      data: { type, label: config.label, config: { ...config.defaultConfig } },
    };
    setNodes((ns) => [...ns, newNode]);
    setPaletteOpen(false);
    toast.success(config.label + ' qoshildi');
  }

  async function validateFunnel() {
    const hasSource = nodes.some(n => n.data.type === 'traffic_source' || n.data.type === 'advertisement');
    const hasCapture = nodes.some(n => n.data.type === 'lead_capture_form' || n.data.type === 'telegram_entry' || n.data.type === 'qr_entry');
    const hasConversion = nodes.some(n => n.data.type === 'conversion');
    const issues: string[] = [];
    if (!hasSource) issues.push('Trafik manbasi yoq');
    if (!hasCapture) issues.push('Capture bosqichi yoq');
    if (!hasConversion) issues.push('Konversiya bosqichi yoq');
    if (edges.length === 0) issues.push('Ulanishlar yoq');
    if (issues.length === 0) {
      toast.success('Voronka togri');
      await db.funnels.update(funnelId, { status: 'active', updatedAt: Date.now() });
    } else {
      toast.error('Muammolar: ' + issues.join(', '));
    }
  }

  async function simulateJourney() {
    const sourceNode = nodes.find(n => n.data.type === 'traffic_source' || n.data.type === 'advertisement');
    if (!sourceNode) { toast.error('Trafik manbasi kerak'); return; }
    const journeyId = generateId('jny');
    await db.funnelEvents.add({
      id: generateId('fev'), funnelId, journeyId,
      nodeId: sourceNode.id, eventType: 'enter', timestamp: Date.now(), isSimulated: true,
    });
    let current = sourceNode.id;
    const visited = new Set([current]);
    let count = 1;
    for (let i = 0; i < 10; i++) {
      const nextEdge = edges.find(e => e.source === current);
      if (!nextEdge || visited.has(nextEdge.target)) break;
      visited.add(nextEdge.target);
      count++;
      await db.funnelEvents.add({
        id: generateId('fev'), funnelId, journeyId,
        nodeId: nextEdge.target, eventType: 'step_complete',
        timestamp: Date.now(), isSimulated: true,
      });
      current = nextEdge.target;
    }
    toast.success('Simulyatsiya: ' + count + ' qadam');
  }

  return (
    <>
      <CommandBar />
      <div className="h-[calc(100vh-3.5rem-4rem)] lg:h-[calc(100vh-3.5rem)] flex relative">
        {/* Mobile palette drawer */}
        {paletteOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setPaletteOpen(false)}>
            <div className="fixed left-0 top-14 bottom-0 w-64 bg-bg-secondary border-r p-3 overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-semibold text-text-secondary uppercase">Node turlari</div>
                <button onClick={() => setPaletteOpen(false)}><X className="h-4 w-4" /></button>
              </div>
              <div className="space-y-1">
                {FUNNEL_NODE_TYPES.map(nt => {
                  const Icon = nt.icon;
                  return (
                    <button key={nt.type} onClick={() => addNode(nt.type)}
                      className="w-full flex items-center gap-2 rounded-lg p-2 text-left text-xs hover:bg-bg-tertiary">
                      <Icon className="h-3.5 w-3.5" style={{ color: nt.color }} />
                      <span>{nt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Desktop palette */}
        <div className="hidden lg:block w-64 border-r bg-bg-secondary overflow-y-auto p-3">
          <div className="text-xs font-semibold text-text-secondary uppercase mb-2">Node turlari</div>
          <div className="space-y-1">
            {FUNNEL_NODE_TYPES.map(nt => {
              const Icon = nt.icon;
              return (
                <button key={nt.type} onClick={() => addNode(nt.type)}
                  className="w-full flex items-center gap-2 rounded-lg p-2 text-left text-xs hover:bg-bg-tertiary">
                  <Icon className="h-3.5 w-3.5" style={{ color: nt.color }} />
                  <span>{nt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes} edges={edges}
            onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => setSelectedNode(node as FunnelFlowNode)}
            nodeTypes={nodeTypes}
            fitView
          >
            <Background gap={16} />
            <Controls />
            <MiniMap />
            <Panel position="top-left" className="!m-2 sm:!m-3">
              <div className="flex items-center gap-1 sm:gap-2 rounded-lg bg-bg-secondary border p-1.5 sm:p-2">
                <Button size="sm" variant="ghost" onClick={() => router.push('/funnels')}><ArrowLeft className="h-3 w-3" /></Button>
                <button onClick={() => setPaletteOpen(true)} className="lg:hidden p-1.5"><Menu className="h-4 w-4" /></button>
                <span className="font-heading font-semibold text-xs sm:text-sm hidden sm:inline">{funnel?.name || 'Voronka'}</span>
              </div>
            </Panel>
            <Panel position="top-right" className="!m-2 sm:!m-3">
              <div className="flex gap-1 sm:gap-2">
                <Button size="sm" variant="outline" onClick={validateFunnel}><span className="hidden sm:inline">Tekshirish</span><span className="sm:hidden">✓</span></Button>
                <Button size="sm" variant="outline" onClick={simulateJourney}><Play className="h-3 w-3" /><span className="hidden sm:inline">Simulyatsiya</span></Button>
                <Button size="sm" onClick={saveFunnel}><Save className="h-3 w-3" /><span className="hidden sm:inline">Saqlash</span></Button>
              </div>
            </Panel>
          </ReactFlow>
        </div>

        {/* Inspector */}
        {selectedNode && (
          <div className="absolute right-0 top-0 bottom-0 w-64 sm:w-72 border-l bg-bg-secondary p-3 sm:p-4 overflow-y-auto z-30 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-semibold text-text-secondary uppercase">Node sozlamalari</div>
              <button onClick={() => setSelectedNode(null)} className="lg:hidden"><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-text-secondary">Label</label>
                <input
                  className="w-full mt-1 rounded border bg-bg-primary px-2 py-1 text-sm"
                  value={selectedNode.data.label}
                  onChange={(e) => {
                    const newLabel = e.target.value;
                    setNodes(ns => ns.map(n => n.id === selectedNode.id ? { ...n, data: { ...n.data, label: newLabel } } : n));
                    setSelectedNode({ ...selectedNode, data: { ...selectedNode.data, label: newLabel } });
                  }}
                />
              </div>
              <div>
                <label className="text-xs text-text-secondary">Turi</label>
                <div className="text-sm mt-1">{getNodeType(selectedNode.data.type)?.label}</div>
              </div>
              <Button size="sm" variant="danger" className="w-full"
                onClick={() => {
                  setNodes(ns => ns.filter(n => n.id !== selectedNode.id));
                  setEdges(es => es.filter(e => e.source !== selectedNode.id && e.target !== selectedNode.id));
                  setSelectedNode(null);
                }}>
                Ochirish
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
