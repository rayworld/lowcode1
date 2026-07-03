import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { DynamicSchemaService } from '../../database/dynamic-schema.service';

@Injectable()
export class DataModelService {
  private readonly logger = new Logger(DataModelService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly dynamicSchema: DynamicSchemaService,
  ) {}

  // --- Entities ---
  async getEntities(applicationId: string) {
    return this.prisma.entity.findMany({
      where: { applicationId },
      include: { fields: true, relations: true, reverseRel: true },
    });
  }

  async createEntity(applicationId: string, dto: { name: string; description?: string }) {
    const entity = await this.prisma.entity.create({
      data: {
        applicationId,
        name: dto.name,
        tableName: dto.name.toLowerCase().replace(/\s+/g, '_'),
        description: dto.description,
      },
    });

    // Auto-create the database table
    try {
      await this.dynamicSchema.createTable(entity.tableName, []);
      this.logger.log(`Auto-created table "${entity.tableName}"`);
    } catch (err) {
      this.logger.warn(`Could not auto-create table "${entity.tableName}": ${err}`);
    }

    return entity;
  }

  async updateEntity(id: string, dto: Record<string, unknown>) {
    const entity = await this.prisma.entity.findUnique({ where: { id } });
    if (!entity) throw new NotFoundException('Entity not found');
    return this.prisma.entity.update({ where: { id }, data: dto });
  }

  async deleteEntity(id: string) {
    const entity = await this.prisma.entity.findUnique({ where: { id } });
    if (!entity) throw new NotFoundException('Entity not found');
    await this.prisma.field.deleteMany({ where: { entityId: id } });
    await this.prisma.relation.deleteMany({ where: { OR: [{ sourceEntityId: id }, { targetEntityId: id }] } });
    await this.prisma.entity.delete({ where: { id } });

    // Drop the database table
    try {
      await this.dynamicSchema.dropTable(entity.tableName);
      this.logger.log(`Dropped table "${entity.tableName}"`);
    } catch (err) {
      this.logger.warn(`Could not drop table "${entity.tableName}": ${err}`);
    }
  }

  // --- Fields ---
  async getFields(entityId: string) {
    return this.prisma.field.findMany({ where: { entityId } });
  }

  async createField(entityId: string, dto: Record<string, unknown>) {
    const field = await this.prisma.field.create({
      data: {
        entityId,
        name: dto.name as string,
        label: dto.label as string | null,
        type: (dto.type as string) ?? 'string',
        required: (dto.required as boolean) ?? false,
        unique: (dto.unique as boolean) ?? false,
        defaultValue: dto.defaultValue as string | null,
        enumValues: (dto.enumValues ?? Prisma.JsonNull) as Prisma.InputJsonValue,
        config: dto.config ?? {},
      },
    });

    // Sync column to database table
    try {
      const entity = await this.prisma.entity.findUnique({ where: { id: entityId } });
      if (entity) {
        await this.dynamicSchema.addColumn(entity.tableName, field.name, field.type);
        this.logger.log(`Added column "${field.name}" to "${entity.tableName}"`);
      }
    } catch (err) {
      this.logger.warn(`Could not sync column: ${err}`);
    }

    return field;
  }

  async updateField(id: string, dto: Record<string, unknown>) {
    const field = await this.prisma.field.findUnique({ where: { id } });
    if (!field) throw new NotFoundException('Field not found');
    return this.prisma.field.update({ where: { id }, data: dto });
  }

  async deleteField(id: string) {
    const field = await this.prisma.field.findUnique({ where: { id } });
    if (!field) throw new NotFoundException('Field not found');
    await this.prisma.field.delete({ where: { id } });

    // Note: we don't drop columns automatically to prevent data loss.
    // Column drops should be done explicitly via Prisma migrations.
    this.logger.log(`Field "${field.name}" deleted from metadata (table column preserved)`);
  }

  // --- Relations ---
  async createRelation(dto: { sourceEntityId: string; targetEntityId: string; type: string }) {
    return this.prisma.relation.create({ data: dto });
  }

  async deleteRelation(id: string) {
    await this.prisma.relation.delete({ where: { id } });
  }
}
