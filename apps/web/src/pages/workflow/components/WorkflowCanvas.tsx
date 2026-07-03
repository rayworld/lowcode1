import { useCallback, useMemo, useRef } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type Connection,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type NodeTypes,
  type EdgeTypes,
  SelectionMode,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { nodeTypes } from './WorkflowNodes';

interface WorkflowCanvasProps {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: (connection: Connection) => void;
  onNodeClick: (nodeId: string) => void;
  onCanvasClick: () => void;
  onDeleteSelected: () => void;
}

export function WorkflowCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeClick,
  onCanvasClick,
  onDeleteSelected,
}: WorkflowCanvasProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  const defaultEdgeOptions = useMemo(
    () => ({
      style: { strokeWidth: 2, stroke: '#94a3b8' },
      type: 'smoothstep',
      animated: false,
    }),
    [],
  );

  const handleNodesChange: OnNodesChange = useCallback(
    (changes) => {
      onNodesChange(changes);
    },
    [onNodesChange],
  );

  const handleEdgesChange: OnEdgesChange = useCallback(
    (changes) => {
      onEdgesChange(changes);
    },
    [onEdgesChange],
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      onConnect(connection);
    },
    [onConnect],
  );

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onNodeClick(node.id);
    },
    [onNodeClick],
  );

  const handlePaneClick = useCallback(() => {
    onCanvasClick();
  }, [onCanvasClick]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        onDeleteSelected();
      }
    },
    [onDeleteSelected],
  );

  return (
    <div ref={reactFlowWrapper} className="flex-1" tabIndex={0} onKeyDown={handleKeyDown}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={handleConnect}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        nodeTypes={nodeTypes as NodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        selectionMode={SelectionMode.Partial}
        deleteKeyCode="Delete"
        snapToGrid
        snapGrid={[20, 20]}
      >
        <Background color="#f1f5f9" gap={20} />
        <Controls className="!rounded-md !border !shadow-sm" />
        <MiniMap
          className="!rounded-md !border !shadow-sm"
          nodeColor={(n) => {
            const colors: Record<string, string> = {
              start: '#22c55e',
              end: '#ef4444',
              approval: '#3b82f6',
              condition: '#f59e0b',
              parallel: '#a855f7',
              automatic: '#64748b',
              notification: '#6366f1',
              timer: '#14b8a6',
            };
            return colors[n.type] || '#94a3b8';
          }}
          maskColor="rgba(0,0,0,0.1)"
        />
      </ReactFlow>
    </div>
  );
}
