import { useState, useCallback, useMemo, useEffect } from 'react';
import { useParams } from 'react-router';
import {
  ReactFlowProvider,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type Connection,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
} from '@xyflow/react';
import { Button, Input, toast, Separator } from '@lowcode/ui';
import { get, post, patch } from '../../lib/api';
import { WorkflowCanvas } from './components/WorkflowCanvas';
import { NodeConfigPanel } from './components/NodeConfigPanel';
import { NODE_DEFAULTS } from './components/WorkflowNodes';
import { Plus, Save, Play, RotateCcw, Loader2 } from 'lucide-react';
import type { Workflow, WorkflowDefinition } from '@lowcode/shared-types';

const NODE_TYPES = [
  { type: 'start', label: '开始', color: 'bg-green-100 text-green-700 border-green-300' },
  { type: 'end', label: '结束', color: 'bg-red-100 text-red-700 border-red-300' },
  { type: 'approval', label: '审批', color: 'bg-blue-100 text-blue-700 border-blue-300' },
  { type: 'condition', label: '条件', color: 'bg-amber-100 text-amber-700 border-amber-300' },
  { type: 'parallel', label: '并行', color: 'bg-purple-100 text-purple-700 border-purple-300' },
  { type: 'automatic', label: '自动', color: 'bg-slate-100 text-slate-700 border-slate-300' },
  { type: 'notification', label: '通知', color: 'bg-indigo-100 text-indigo-700 border-indigo-300' },
  { type: 'timer', label: '定时', color: 'bg-teal-100 text-teal-700 border-teal-300' },
];

const INITIAL_NODES: Node[] = [
  {
    id: 'start-1',
    type: 'start',
    position: { x: 100, y: 250 },
    data: { label: '开始', config: {} },
  },
  {
    id: 'end-1',
    type: 'end',
    position: { x: 600, y: 250 },
    data: { label: '结束', config: {} },
  },
];

const INITIAL_EDGES: Edge[] = [
  { id: 'e-start-end', source: 'start-1', target: 'end-1' },
];

function generateId() {
  return `node-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function WorkflowDesignerPage() {
  const { appId, workflowId } = useParams<{ appId: string; workflowId: string }>();
  const [nodes, setNodes] = useState<Node[]>(INITIAL_NODES);
  const [edges, setEdges] = useState<Edge[]>(INITIAL_EDGES);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [workflowName, setWorkflowName] = useState('新建工作流');
  const [saving, setSaving] = useState(false);
  const [loadedId, setLoadedId] = useState<string | null>(null);

  // Load workflow from URL param
  useEffect(() => {
    if (workflowId && workflowId !== loadedId) {
      (async () => {
        try {
          const res = await get<{ name: string; definition?: { nodes: any[]; edges: any[] } }>(
            `applications/${appId}/workflows/${workflowId}`
          );
          if (res.success) {
            setWorkflowName(res.data.name);
            setLoadedId(workflowId);
            if (res.data.definition?.nodes) {
              // Convert stored node format to React Flow format
              // Stored: { id, type, label, position, config }
              // React Flow: { id, type, position, data: { label, config } }
              const flowNodes: Node[] = res.data.definition.nodes.map((n: any) => ({
                id: n.id,
                type: n.type,
                position: n.position,
                data: { label: n.label, config: n.config || {} },
              }));
              setNodes(flowNodes);
              setEdges((res.data.definition.edges || []) as Edge[]);
            }
          }
        } catch {
          toast({ title: '加载工作流失败', variant: 'error' });
        }
      })();
    }
  }, [workflowId, appId, loadedId]);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId],
  );

  // Node/Edge change handlers
  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [],
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({
        ...connection,
        animated: true,
        style: { strokeWidth: 2 },
      }, eds));
    },
    [],
  );

  // Add node to canvas
  const addNode = useCallback((type: string) => {
    const defaults = NODE_DEFAULTS[type];
    if (!defaults) return;

    const id = generateId();
    const newNode: Node = {
      id,
      type,
      position: {
        x: 200 + Math.random() * 200,
        y: 150 + Math.random() * 200,
      },
      data: {
        label: defaults.label,
        config: { ...defaults.config },
      },
    };

    setNodes((nds) => [...nds, newNode]);
    toast({ title: `已添加 ${defaults.label} 节点` });
  }, []);

  // Update node data
  const updateNodeData = useCallback(
    (nodeId: string, newConfig: Record<string, unknown>) => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === nodeId
            ? {
                ...n,
                data: {
                  label: (newConfig.label as string) || n.data.label,
                  config: newConfig,
                },
              }
            : n,
        ),
      );
    },
    [],
  );

  // Delete selected
  const deleteSelected = useCallback(() => {
    // Delete selected nodes
    setNodes((nds) => nds.filter((n) => !n.selected));
    setEdges((eds) => eds.filter((e) => !e.selected));
    setSelectedNodeId(null);
  }, []);

  // Save workflow
  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      const definition: WorkflowDefinition = {
        nodes: nodes.map((n) => ({
          id: n.id,
          type: n.type as any,
          label: (n.data.label as string) || n.type,
          position: n.position,
          config: (n.data.config as Record<string, unknown>) || {},
        })),
        edges: edges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.label,
        })),
      };

      if (!appId) throw new Error('No app ID');
      if (loadedId) {
        await patch(`applications/${appId}/workflows/${loadedId}`, { name: workflowName, definition });
      } else {
        const res = await post<{ id: string }>(`applications/${appId}/workflows`, { name: workflowName, definition });
        if (res.success) {
          setLoadedId(res.data.id);
        }
      }
      toast({ title: '工作流已保存', variant: 'success' });
    } catch {
      toast({ title: '保存失败', variant: 'error' });
    } finally {
      setSaving(false);
    }
  }, [nodes, edges, workflowName, loadedId, appId]);

  // Reset
  const handleReset = useCallback(() => {
    setNodes(INITIAL_NODES);
    setEdges(INITIAL_EDGES);
    setSelectedNodeId(null);
    toast({ title: '画布已重置' });
  }, []);

  return (
    <ReactFlowProvider>
      <div className="flex h-full flex-col">
        {/* Toolbar */}
        <header className="flex h-12 items-center justify-between border-b bg-card px-4">
          <div className="flex items-center gap-2">
            <Input
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              className="h-7 w-44 text-sm font-semibold"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleReset}>
              <RotateCcw className="mr-1.5 h-4 w-4" /> 重置
            </Button>
            <Button variant="outline" size="sm">
              <Play className="mr-1.5 h-4 w-4" /> 测试
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving}>
              {saving ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-1.5 h-4 w-4" />
              )}
              {saving ? '保存中...' : '保存'}
            </Button>
          </div>
        </header>

        {/* Node palette */}
        <div className="flex items-center gap-1.5 border-b bg-muted/20 px-4 py-1.5">
          <span className="mr-1 text-xs font-medium text-muted-foreground">节点：</span>
          {NODE_TYPES.map((nt) => (
            <button
              key={nt.type}
              onClick={() => addNode(nt.type)}
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors hover:shadow-sm ${nt.color}`}
            >
              <Plus className="h-3 w-3" />
              {nt.label}
            </button>
          ))}
        </div>

        {/* Editor area */}
        <div className="flex flex-1 overflow-hidden">
          <WorkflowCanvas
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={setSelectedNodeId}
            onCanvasClick={() => setSelectedNodeId(null)}
            onDeleteSelected={deleteSelected}
          />
          <NodeConfigPanel
            node={selectedNode}
            onUpdateNode={updateNodeData}
            onDeleteNode={(id) => {
              setNodes((nds) => nds.filter((n) => n.id !== id));
              setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
              setSelectedNodeId(null);
            }}
          />
        </div>
      </div>
    </ReactFlowProvider>
  );
}
