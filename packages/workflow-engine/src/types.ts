import type { WorkflowDefinition, WorkflowStatus } from '@lowcode/shared-types';

export interface ExecutionContext {
  instanceId: string;
  workflowId: string;
  data: Record<string, unknown>;
  currentNodeId: string | null;
  status: WorkflowStatus;
  history: Array<{
    nodeId: string;
    action: string;
    timestamp: string;
    actor?: string;
    comment?: string;
  }>;
}

export interface NodeHandler {
  type: string;
  execute: (context: ExecutionContext, config: Record<string, unknown>) => Promise<ExecutionContext>;
}

export type WorkflowEventType =
  | 'instance.created'
  | 'node.entered'
  | 'node.completed'
  | 'node.error'
  | 'instance.completed'
  | 'instance.rejected';

export interface WorkflowEvent {
  type: WorkflowEventType;
  instanceId: string;
  workflowId: string;
  nodeId?: string;
  timestamp: string;
  data?: Record<string, unknown>;
}
