import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { DynamicSchemaService } from '../../database/dynamic-schema.service';

/**
 * Service that bridges entity definitions with dynamic CRUD operations.
 * When a data model entity is created, this service creates the real
 * database table and provides CRUD operations against it.
 */
@Injectable()
export class DynamicDataService {
  private readonly logger = new Logger(DynamicDataService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly dynamicSchema: DynamicSchemaService,
  ) {}

  /**
   * Create a real database table for an entity and optionally insert seed data
   */
  async syncTable(entityId: string): Promise<void> {
    const entity = await this.prisma.entity.findUnique({
      where: { id: entityId },
      include: { fields: true },
    });
    if (!entity) throw new NotFoundException('Entity not found');

    const fieldDefs = entity.fields.map((f) => ({
      name: f.name,
      type: f.type,
    }));

    await this.dynamicSchema.createTable(entity.tableName, fieldDefs);
    this.logger.log(`Synced table "${entity.tableName}" for entity "${entity.name}"`);
  }

  /**
   * Drop the database table for an entity
   */
  async dropTable(entityId: string): Promise<void> {
    const entity = await this.prisma.entity.findUnique({
      where: { id: entityId },
    });
    if (!entity) throw new NotFoundException('Entity not found');

    await this.dynamicSchema.dropTable(entity.tableName);
    this.logger.log(`Dropped table "${entity.tableName}"`);
  }

  /**
   * List all records from a dynamic table
   */
  async list(entityId: string, filters?: Record<string, unknown>) {
    const entity = await this.prisma.entity.findUnique({
      where: { id: entityId },
      include: { fields: true },
    });
    if (!entity) throw new NotFoundException('Entity not found');

    return this.dynamicSchema.query(entity.tableName, filters);
  }

  /**
   * Get a single record by ID
   */
  async get(entityId: string, recordId: string) {
    const entity = await this.prisma.entity.findUnique({
      where: { id: entityId },
    });
    if (!entity) throw new NotFoundException('Entity not found');

    const results = await this.dynamicSchema.query(entity.tableName, { id: recordId });
    const record = results[0];
    if (!record) throw new NotFoundException('Record not found');
    return record;
  }

  /**
   * Create a record in a dynamic table
   */
  async create(entityId: string, data: Record<string, unknown>) {
    const entity = await this.prisma.entity.findUnique({
      where: { id: entityId },
      include: { fields: true },
    });
    if (!entity) throw new NotFoundException('Entity not found');

    // Filter data to only include defined fields
    const validFields = new Set(entity.fields.map((f) => f.name));
    const filteredData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      if (validFields.has(key)) {
        filteredData[key] = value;
      }
    }

    await this.dynamicSchema.createTable(entity.tableName, entity.fields.map(f => ({
      name: f.name,
      type: f.type,
    }))).catch(() => {
      // Table already exists, ignore
    });

    // Use raw SQL for insert
    const keys = Object.keys(filteredData);
    const values = Object.values(filteredData);
    const cols = keys.map((k) => `"${k}"`).join(', ');
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');

    const result = await this.prisma.$queryRawUnsafe(
      `INSERT INTO "${entity.tableName}" (${cols}) VALUES (${placeholders}) RETURNING *;`,
      ...values,
    );

    return Array.isArray(result) ? result[0] : result;
  }

  /**
   * Update a record in a dynamic table
   */
  async update(entityId: string, recordId: string, data: Record<string, unknown>) {
    const entity = await this.prisma.entity.findUnique({
      where: { id: entityId },
      include: { fields: true },
    });
    if (!entity) throw new NotFoundException('Entity not found');

    const validFields = new Set(entity.fields.map((f) => f.name));
    const filteredData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      if (validFields.has(key)) {
        filteredData[key] = value;
      }
    }

    if (Object.keys(filteredData).length === 0) {
      throw new NotFoundException('No valid fields to update');
    }

    const setClauses = Object.keys(filteredData).map((key, i) => `"${key}" = $${i + 1}`).join(', ');
    const values = [...Object.values(filteredData), recordId];

    const result = await this.prisma.$queryRawUnsafe(
      `UPDATE "${entity.tableName}" SET ${setClauses}, "updatedAt" = NOW() WHERE id = $${values.length} RETURNING *;`,
      ...values,
    );

    return Array.isArray(result) ? result[0] : result;
  }

  /**
   * Delete a record from a dynamic table
   */
  async delete(entityId: string, recordId: string): Promise<void> {
    const entity = await this.prisma.entity.findUnique({
      where: { id: entityId },
    });
    if (!entity) throw new NotFoundException('Entity not found');

    await this.prisma.$executeRawUnsafe(
      `DELETE FROM "${entity.tableName}" WHERE id = $1;`,
      recordId,
    );
  }
}
