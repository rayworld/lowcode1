import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * Service for managing dynamic database tables created by the data model designer.
 * This allows the low-code platform to create real database tables for user-defined entities.
 */
@Injectable()
export class DynamicSchemaService {
  private readonly logger = new Logger(DynamicSchemaService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Create a new database table for an entity
   */
  async createTable(tableName: string, fields: Array<{ name: string; type: string }>): Promise<void> {
    const columns = fields
      .map((f) => {
        const colType = this.mapFieldType(f.type);
        return `"${f.name}" ${colType}`;
      })
      .join(',\n  ');

    const sql = `
      CREATE TABLE IF NOT EXISTS "${tableName}" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        ${columns},
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;

    try {
      await this.prisma.$executeRawUnsafe(sql);
      this.logger.log(`Created table: ${tableName}`);
    } catch (error) {
      this.logger.error(`Failed to create table ${tableName}:`, error);
      throw error;
    }
  }

  /**
   * Drop a database table
   */
  async dropTable(tableName: string): Promise<void> {
    try {
      await this.prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS "${tableName}" CASCADE;`);
      this.logger.log(`Dropped table: ${tableName}`);
    } catch (error) {
      this.logger.error(`Failed to drop table ${tableName}:`, error);
      throw error;
    }
  }

  /**
   * Add a column to an existing table
   */
  async addColumn(tableName: string, columnName: string, type: string): Promise<void> {
    const colType = this.mapFieldType(type);
    try {
      await this.prisma.$executeRawUnsafe(
        `ALTER TABLE "${tableName}" ADD COLUMN IF NOT EXISTS "${columnName}" ${colType};`,
      );
      this.logger.log(`Added column ${columnName} to ${tableName}`);
    } catch (error) {
      this.logger.error(`Failed to add column:`, error);
      throw error;
    }
  }

  /**
   * Dynamic CRUD: Insert a row
   */
  async insert(tableName: string, data: Record<string, unknown>): Promise<Record<string, unknown>> {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
    const columns = keys.map((k) => `"${k}"`).join(', ');

    const result = await this.prisma.$executeRawUnsafe(
      `INSERT INTO "${tableName}" (${columns}) VALUES (${placeholders}) RETURNING *;`,
      ...values,
    );
    return result as unknown as Record<string, unknown>;
  }

  /**
   * Dynamic CRUD: Query rows
   */
  async query(tableName: string, filters?: Record<string, unknown>): Promise<Record<string, unknown>[]> {
    if (!filters || Object.keys(filters).length === 0) {
      return this.prisma.$queryRawUnsafe(`SELECT * FROM "${tableName}" ORDER BY "createdAt" DESC;`) as Promise<
        Record<string, unknown>[]
      >;
    }

    const conditions = Object.entries(filters)
      .map(([key], index) => `"${key}" = $${index + 1}`)
      .join(' AND ');
    const values = Object.values(filters);

    return this.prisma.$queryRawUnsafe(
      `SELECT * FROM "${tableName}" WHERE ${conditions} ORDER BY "createdAt" DESC;`,
      ...values,
    ) as Promise<Record<string, unknown>[]>;
  }

  private mapFieldType(type: string): string {
    const typeMap: Record<string, string> = {
      string: 'TEXT',
      text: 'TEXT',
      number: 'DOUBLE PRECISION',
      integer: 'INTEGER',
      boolean: 'BOOLEAN',
      date: 'TIMESTAMPTZ',
      json: 'JSONB',
      enum: 'TEXT',
    };
    return typeMap[type] || 'TEXT';
  }
}
