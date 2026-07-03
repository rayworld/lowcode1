import { describe, it, expect, vi } from 'vitest';
import { WorkflowExecutor } from '../WorkflowExecutor';
import type { WorkflowDefinition } from '@lowcode/shared-types';

describe('WorkflowExecutor', () => {
  const executor = new WorkflowExecutor();

  const simpleWorkflow: WorkflowDefinition = {
    nodes: [
      { id: 'start', type: 'start', label: 'Start', position: { x: 0, y: 0 }, config: {} },
      { id: 'end', type: 'end', label: 'End', position: { x: 200, y: 0 }, config: {} },
    ],
    edges: [{ id: 'e1', source: 'start', target: 'end' }],
  };

  it('should execute a simple start→end workflow', async () => {
    const result = await executor.execute(simpleWorkflow, { test: true });
    expect(result.status).toBe('approved');
    expect(result.currentNodeId).toBe('end');
    expect(result.data).toEqual({ test: true });
  });

  it('should record history entries for each node', async () => {
    const result = await executor.execute(simpleWorkflow, {});
    expect(result.history.length).toBeGreaterThanOrEqual(2);
    expect(result.history[0].action).toBe('enter');
  });

  it('should throw error for workflow without start node', async () => {
    const invalidWorkflow: WorkflowDefinition = {
      nodes: [{ id: 'nope', type: 'end', label: 'End', position: { x: 0, y: 0 }, config: {} }],
      edges: [],
    };
    await expect(executor.execute(invalidWorkflow, {})).rejects.toThrow('must have a start node');
  });

  it('should evaluate conditions on edges', async () => {
    const conditionWorkflow: WorkflowDefinition = {
      nodes: [
        { id: 'start', type: 'start', label: 'Start', position: { x: 0, y: 0 }, config: {} },
        { id: 'condition', type: 'condition', label: 'Check', position: { x: 200, y: 0 }, config: {} },
        { id: 'approved', type: 'end', label: 'Approved', position: { x: 400, y: -100 }, config: {} },
        { id: 'rejected', type: 'end', label: 'Rejected', position: { x: 400, y: 100 }, config: {} },
      ],
      edges: [
        { id: 'e1', source: 'start', target: 'condition' },
        { id: 'e2', source: 'condition', target: 'approved', label: 'Approved', condition: 'data.amount > 100' },
        { id: 'e3', source: 'condition', target: 'rejected', label: 'Rejected' },
      ],
    };

    const approved = await executor.execute(conditionWorkflow, { amount: 500 });
    expect(approved.status).toBe('approved');

    const rejected = await executor.execute(conditionWorkflow, { amount: 50 });
    expect(rejected.status).toBe('rejected');
  });

  it('should emit events during execution', async () => {
    const events: string[] = [];
    executor.onEvent((event) => events.push(event.type));

    await executor.execute(simpleWorkflow, {});
    expect(events).toContain('instance.created');
    expect(events).toContain('node.entered');
    expect(events).toContain('node.completed');
    expect(events).toContain('instance.completed');
  });

  it('should call registered node handlers', async () => {
    const approvalHandler = vi.fn().mockResolvedValue({});
    executor.registerHandler({
      type: 'approval',
      execute: approvalHandler,
    });

    const approvalWorkflow: WorkflowDefinition = {
      nodes: [
        { id: 'start', type: 'start', label: 'Start', position: { x: 0, y: 0 }, config: {} },
        { id: 'approve1', type: 'approval', label: 'Approve', position: { x: 200, y: 0 }, config: { mode: 'or' } },
        { id: 'end', type: 'end', label: 'End', position: { x: 400, y: 0 }, config: {} },
      ],
      edges: [
        { id: 'e1', source: 'start', target: 'approve1' },
        { id: 'e2', source: 'approve1', target: 'end' },
      ],
    };

    await executor.execute(approvalWorkflow, {});
    expect(approvalHandler).toHaveBeenCalledTimes(1);
    expect(approvalHandler).toHaveBeenCalledWith(
      expect.objectContaining({
        currentNodeId: 'approve1',
        status: 'running',
      }),
      { mode: 'or' },
    );
  });
});
