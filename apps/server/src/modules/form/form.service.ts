import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class FormService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(applicationId: string) {
    return this.prisma.form.findMany({ where: { applicationId }, orderBy: { createdAt: 'desc' } });
  }

  async create(applicationId: string, dto: { name: string; schema?: Record<string, unknown> }) {
    return this.prisma.form.create({
      data: {
        applicationId,
        name: dto.name,
        schema: (dto.schema ?? { title: '', type: 'object', properties: {} }) as Prisma.InputJsonValue,
      },
    });
  }

  async update(id: string, dto: Record<string, unknown>) {
    const form = await this.prisma.form.findUnique({ where: { id } });
    if (!form) throw new NotFoundException('Form not found');
    return this.prisma.form.update({ where: { id }, data: dto });
  }

  async delete(id: string) {
    await this.prisma.form.delete({ where: { id } });
  }
}
