import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ApplicationService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.application.findMany({
      include: { _count: { select: { entities: true, pages: true, workflows: true } } },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const app = await this.prisma.application.findUnique({
      where: { id },
      include: {
        entities: { include: { fields: true, relations: true } },
        pages: true,
        forms: true,
        workflows: true,
        roles: true,
      },
    });
    if (!app) throw new NotFoundException('Application not found');
    return app;
  }

  async create(dto: { name: string; description?: string }, userId: string) {
    return this.prisma.application.create({
      data: {
        userId,
        name: dto.name,
        description: dto.description,
      },
    });
  }

  async update(id: string, dto: { name?: string; description?: string }) {
    const app = await this.prisma.application.findUnique({ where: { id } });
    if (!app) throw new NotFoundException('Application not found');
    return this.prisma.application.update({
      where: { id },
      data: dto,
    });
  }

  async delete(id: string) {
    const app = await this.prisma.application.findUnique({ where: { id } });
    if (!app) throw new NotFoundException('Application not found');

    // Cascade delete all related records
    // 1. Workflow logs → instances → workflows
    const workflows = await this.prisma.workflow.findMany({ where: { applicationId: id }, select: { id: true } });
    for (const wf of workflows) {
      const instances = await this.prisma.workflowInstance.findMany({ where: { workflowId: wf.id }, select: { id: true } });
      for (const inst of instances) {
        await this.prisma.workflowLog.deleteMany({ where: { instanceId: inst.id } });
      }
      await this.prisma.workflowInstance.deleteMany({ where: { workflowId: wf.id } });
    }
    await this.prisma.workflow.deleteMany({ where: { applicationId: id } });

    // 2. Page versions → pages
    const pages = await this.prisma.page.findMany({ where: { applicationId: id }, select: { id: true } });
    for (const page of pages) {
      await this.prisma.pageVersion.deleteMany({ where: { pageId: page.id } });
    }
    await this.prisma.page.deleteMany({ where: { applicationId: id } });

    // 3. Forms
    await this.prisma.form.deleteMany({ where: { applicationId: id } });

    // 4. Relations → fields → entities
    const entities = await this.prisma.entity.findMany({ where: { applicationId: id }, select: { id: true } });
    for (const entity of entities) {
      await this.prisma.relation.deleteMany({ where: { OR: [{ sourceEntityId: entity.id }, { targetEntityId: entity.id }] } });
      await this.prisma.field.deleteMany({ where: { entityId: entity.id } });
    }
    await this.prisma.entity.deleteMany({ where: { applicationId: id } });

    // 5. Roles
    await this.prisma.role.deleteMany({ where: { applicationId: id } });

    // 6. Finally delete the application
    await this.prisma.application.delete({ where: { id } });
  }
}
