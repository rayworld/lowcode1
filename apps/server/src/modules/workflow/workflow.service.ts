import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { WorkflowGateway } from './workflow.gateway';

@Injectable()
export class WorkflowService {
  private readonly logger = new Logger(WorkflowService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly gateway: WorkflowGateway,
  ) {}

  // --- Workflow Definitions ---

  async findAll(applicationId: string) {
    return this.prisma.workflow.findMany({
      where: { applicationId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const workflow = await this.prisma.workflow.findUnique({
      where: { id },
      include: { instances: { include: { logs: true }, orderBy: { createdAt: 'desc' }, take: 10 } },
    });
    if (!workflow) throw new NotFoundException('Workflow not found');
    return workflow;
  }

  async create(applicationId: string, dto: { name: string; definition?: Record<string, unknown> }) {
    const defaultDefinition = {
      nodes: [
        { id: 'start-1', type: 'start', label: 'Start', position: { x: 100, y: 250 }, config: {} },
        { id: 'end-1', type: 'end', label: 'End', position: { x: 600, y: 250 }, config: {} },
      ],
      edges: [{ id: 'e1', source: 'start-1', target: 'end-1' }],
    };

    return this.prisma.workflow.create({
      data: {
        applicationId,
        name: dto.name,
        definition: (dto.definition ?? defaultDefinition) as Prisma.InputJsonValue,
      },
    });
  }

  async update(id: string, dto: Record<string, unknown>) {
    const workflow = await this.prisma.workflow.findUnique({ where: { id } });
    if (!workflow) throw new NotFoundException('Workflow not found');
    return this.prisma.workflow.update({ where: { id }, data: dto });
  }

  async publish(id: string) {
    const workflow = await this.prisma.workflow.findUnique({ where: { id } });
    if (!workflow) throw new NotFoundException('Workflow not found');
    return this.prisma.workflow.update({ where: { id }, data: { published: true } });
  }

  async delete(id: string) {
    await this.prisma.workflowLog.deleteMany({
      where: { instance: { workflowId: id } },
    });
    await this.prisma.workflowInstance.deleteMany({ where: { workflowId: id } });
    await this.prisma.workflow.delete({ where: { id } });
  }

  // --- Instances ---

  async startInstance(workflowId: string, data?: Record<string, unknown>) {
    const workflow = await this.prisma.workflow.findUnique({ where: { id: workflowId } });
    if (!workflow) throw new NotFoundException('Workflow not found');

    const instance = await this.prisma.workflowInstance.create({
      data: {
        workflowId,
        status: 'running',
        data: (data ?? {}) as Prisma.InputJsonValue,
      },
    });

    // Log instance creation
    await this.prisma.workflowLog.create({
      data: {
        instanceId: instance.id,
        action: 'instance.created',
        comment: 'Workflow instance started',
      },
    });

    // Find start node and log entry
    const definition = workflow.definition as { nodes?: Array<{ id: string; type?: string }> };
    const startNode = definition?.nodes?.find((n) => n.type === 'start' || n.id.startsWith('start'));
    if (startNode) {
      await this.prisma.workflowLog.create({
        data: {
          instanceId: instance.id,
          nodeId: startNode.id,
          action: 'node.entered',
          comment: 'Entered start node',
        },
      });
    }

    // Notify via WebSocket
    this.gateway.emitInstanceUpdate(instance.id, workflowId, 'instance.created', {
      status: 'running',
      instanceId: instance.id,
    });

    return instance;
  }

  async getInstances(workflowId?: string) {
    const where = workflowId ? { workflowId } : {};
    return this.prisma.workflowInstance.findMany({
      where,
      include: {
        logs: { orderBy: { createdAt: 'asc' } },
        workflow: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getInstance(instanceId: string) {
    const instance = await this.prisma.workflowInstance.findUnique({
      where: { id: instanceId },
      include: {
        logs: { orderBy: { createdAt: 'asc' } },
        workflow: true,
      },
    });
    if (!instance) throw new NotFoundException('Instance not found');
    return instance;
  }

  // --- Approval Operations ---

  async approve(
    instanceId: string,
    actor: string,
    comment?: string,
  ) {
    const instance = await this.prisma.workflowInstance.findUnique({
      where: { id: instanceId },
      include: { workflow: true },
    });
    if (!instance) throw new NotFoundException('Instance not found');
    if (instance.status !== 'running') {
      throw new BadRequestException(`Cannot approve: instance is ${instance.status}`);
    }

    // Log approval action
    await this.prisma.workflowLog.create({
      data: {
        instanceId,
        action: 'node.approved',
        actor,
        comment: comment || 'Approved',
      },
    });

    // Check if approval is sequential or requires all
    const definition = instance.workflow.definition as {
      nodes?: Array<{ id: string; type: string; config?: Record<string, unknown> }>;
    };
    const approvalNodes = definition?.nodes?.filter((n) => n.type === 'approval') || [];

    if (approvalNodes.length <= 1) {
      // Simple case: complete the workflow
      await this.completeInstance(instanceId, 'approved');
    }

    this.gateway.emitInstanceUpdate(instanceId, instance.workflowId, 'node.approved', { actor, comment });

    return this.getInstance(instanceId);
  }

  async reject(
    instanceId: string,
    actor: string,
    comment?: string,
  ) {
    const instance = await this.prisma.workflowInstance.findUnique({
      where: { id: instanceId },
    });
    if (!instance) throw new NotFoundException('Instance not found');
    if (instance.status !== 'running') {
      throw new BadRequestException(`Cannot reject: instance is ${instance.status}`);
    }

    await this.prisma.workflowLog.create({
      data: {
        instanceId,
        action: 'node.rejected',
        actor,
        comment: comment || 'Rejected',
      },
    });

    await this.completeInstance(instanceId, 'rejected');

    this.gateway.emitInstanceUpdate(instanceId, instance.workflowId, 'node.rejected', { actor, comment });

    return this.getInstance(instanceId);
  }

  private async completeInstance(instanceId: string, status: string) {
    await this.prisma.workflowInstance.update({
      where: { id: instanceId },
      data: { status },
    });

    await this.prisma.workflowLog.create({
      data: {
        instanceId,
        action: `instance.${status}`,
        comment: `Workflow ${status}`,
      },
    });
  }

  // --- Logs ---

  async getLogs(instanceId: string) {
    return this.prisma.workflowLog.findMany({
      where: { instanceId },
      orderBy: { createdAt: 'asc' },
    });
  }
}
