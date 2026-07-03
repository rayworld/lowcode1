import type { WorkflowDefinition } from '@lowcode/shared-types';
import type { ExecutionContext, NodeHandler, WorkflowEvent } from './types';

/**
 * Workflow execution engine.
 * Processes workflow definitions by traversing nodes and edges.
 */
export class WorkflowExecutor {
  private handlers: Map<string, NodeHandler> = new Map();
  private listeners: Array<(event: WorkflowEvent) => void> = [];

  registerHandler(handler: NodeHandler): void {
    this.handlers.set(handler.type, handler);
  }

  onEvent(listener: (event: WorkflowEvent) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private emit(event: WorkflowEvent): void {
    this.listeners.forEach((l) => l(event));
  }

  async execute(
    workflow: WorkflowDefinition,
    initialData: Record<string, unknown>,
  ): Promise<ExecutionContext> {
    const startNode = workflow.nodes.find((n) => n.type === 'start');
    if (!startNode) {
      throw new Error('Workflow must have a start node');
    }

    const context: ExecutionContext = {
      instanceId: crypto.randomUUID(),
      workflowId: '',
      data: { ...initialData },
      currentNodeId: startNode.id,
      status: 'running',
      history: [],
    };

    this.emit({
      type: 'instance.created',
      instanceId: context.instanceId,
      workflowId: context.workflowId,
      timestamp: new Date().toISOString(),
    });

    return this.traverse(workflow, context, startNode.id);
  }

  private async traverse(
    workflow: WorkflowDefinition,
    context: ExecutionContext,
    nodeId: string,
  ): Promise<ExecutionContext> {
    const node = workflow.nodes.find((n) => n.id === nodeId);
    if (!node) {
      throw new Error(`Node ${nodeId} not found`);
    }

    // Enter node
    context.currentNodeId = nodeId;
    context.history.push({
      nodeId,
      action: 'enter',
      timestamp: new Date().toISOString(),
    });

    this.emit({
      type: 'node.entered',
      instanceId: context.instanceId,
      workflowId: context.workflowId,
      nodeId,
      timestamp: new Date().toISOString(),
    });

    // Handle node
    if (node.type === 'end') {
      context.status = 'approved';
      this.emit({
        type: 'instance.completed',
        instanceId: context.instanceId,
        workflowId: context.workflowId,
        nodeId,
        timestamp: new Date().toISOString(),
      });
      return context;
    }

    const handler = this.handlers.get(node.type);
    if (handler) {
      try {
        context = await handler.execute(context, node.config);
      } catch (error) {
        context.history.push({
          nodeId,
          action: 'error',
          timestamp: new Date().toISOString(),
          comment: String(error),
        });
        this.emit({
          type: 'node.error',
          instanceId: context.instanceId,
          workflowId: context.workflowId,
          nodeId,
          timestamp: new Date().toISOString(),
          data: { error: String(error) },
        });
        throw error;
      }
    }

    // Complete node
    context.history.push({
      nodeId,
      action: 'complete',
      timestamp: new Date().toISOString(),
    });

    this.emit({
      type: 'node.completed',
      instanceId: context.instanceId,
      workflowId: context.workflowId,
      nodeId,
      timestamp: new Date().toISOString(),
    });

    // Find next node
    const outgoingEdge = workflow.edges.find((e) => e.source === nodeId);
    if (!outgoingEdge) {
      // No outgoing edges — might be an end node without type 'end'
      context.status = 'approved';
      return context;
    }

    // Check condition on edge
    if (outgoingEdge.condition) {
      const conditionMet = this.evaluateCondition(outgoingEdge.condition, context.data);
      if (!conditionMet) {
        // Find alternative branch
        const altEdge = workflow.edges.find(
          (e) => e.source === nodeId && e.id !== outgoingEdge.id,
        );
        if (altEdge) {
          return this.traverse(workflow, context, altEdge.target);
        }
        // No valid path — end
        context.status = 'rejected';
        return context;
      }
    }

    return this.traverse(workflow, context, outgoingEdge.target);
  }

  private evaluateCondition(condition: string, data: Record<string, unknown>): boolean {
    try {
      // Simple expression evaluation (expand this with a proper expression parser)
      const fn = new Function('data', `with(data) { return Boolean(${condition}); }`);
      return fn(data);
    } catch {
      console.warn(`Failed to evaluate condition: ${condition}`);
      return false;
    }
  }
}
