import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { DynamicSchemaService } from '../../database/dynamic-schema.service';

interface FieldDef {
  name: string;
  type: string;
  required?: boolean;
  unique?: boolean;
  enumValues?: string[];
}

interface EntityDef {
  name: string;
  fields: FieldDef[];
}

interface RelationDef {
  source: string;   // entity name
  target: string;
  type: 'oneToOne' | 'oneToMany' | 'manyToMany';
}

interface TemplateDef {
  name: string;
  entities: EntityDef[];
  relations?: RelationDef[];
}

const TEMPLATES: Record<string, TemplateDef> = {
  orders: {
    name: '订单管理',
    entities: [
      {
        name: 'Customer',
        fields: [
          { name: 'name', type: 'string', required: true },
          { name: 'email', type: 'string' },
          { name: 'phone', type: 'string' },
          { name: 'company', type: 'string' },
        ],
      },
      {
        name: 'Product',
        fields: [
          { name: 'name', type: 'string', required: true },
          { name: 'sku', type: 'string', unique: true },
          { name: 'price', type: 'number', required: true },
          { name: 'stock', type: 'number' },
          { name: 'category', type: 'string' },
        ],
      },
      {
        name: 'Order',
        fields: [
          { name: 'orderNo', type: 'string', required: true, unique: true },
          { name: 'totalAmount', type: 'number', required: true },
          { name: 'status', type: 'enum', enumValues: ['待付款', '已付款', '已发货', '已送达', '已取消'] },
          { name: 'orderDate', type: 'date', required: true },
        ],
      },
      {
        name: 'OrderItem',
        fields: [
          { name: 'quantity', type: 'number', required: true },
          { name: 'unitPrice', type: 'number', required: true },
          { name: 'subtotal', type: 'number', required: true },
        ],
      },
    ],
    relations: [
      { source: 'Customer', target: 'Order', type: 'oneToMany' },
      { source: 'Order', target: 'OrderItem', type: 'oneToMany' },
      { source: 'Product', target: 'OrderItem', type: 'oneToMany' },
    ],
  },
  customers: {
    name: '客户管理',
    entities: [
      {
        name: 'Customer',
        fields: [
          { name: 'name', type: 'string', required: true },
          { name: 'email', type: 'string', unique: true },
          { name: 'phone', type: 'string' },
          { name: 'company', type: 'string' },
          { name: 'address', type: 'string' },
          { name: 'level', type: 'enum', enumValues: ['普通', '银卡', '金卡', '钻石'] },
        ],
      },
      {
        name: 'Contact',
        fields: [
          { name: 'name', type: 'string', required: true },
          { name: 'position', type: 'string' },
          { name: 'phone', type: 'string' },
          { name: 'email', type: 'string' },
          { name: 'isPrimary', type: 'boolean' },
        ],
      },
    ],
    relations: [
      { source: 'Customer', target: 'Contact', type: 'oneToMany' },
    ],
  },
  materials: {
    name: '物料管理',
    entities: [
      {
        name: 'Category',
        fields: [
          { name: 'name', type: 'string', required: true },
          { name: 'code', type: 'string', unique: true },
          { name: 'description', type: 'string' },
        ],
      },
      {
        name: 'Supplier',
        fields: [
          { name: 'name', type: 'string', required: true },
          { name: 'contact', type: 'string' },
          { name: 'phone', type: 'string' },
          { name: 'email', type: 'string' },
          { name: 'address', type: 'string' },
        ],
      },
      {
        name: 'Material',
        fields: [
          { name: 'name', type: 'string', required: true },
          { name: 'code', type: 'string', unique: true },
          { name: 'spec', type: 'string' },
          { name: 'unit', type: 'string' },
          { name: 'price', type: 'number', required: true },
          { name: 'minStock', type: 'number' },
          { name: 'currentStock', type: 'number' },
        ],
      },
    ],
    relations: [
      { source: 'Category', target: 'Material', type: 'oneToMany' },
      { source: 'Supplier', target: 'Material', type: 'oneToMany' },
    ],
  },
  courses: {
    name: '课程管理',
    entities: [
      {
        name: 'Student',
        fields: [
          { name: 'name', type: 'string', required: true },
          { name: 'email', type: 'string', unique: true },
          { name: 'phone', type: 'string' },
          { name: 'birthDate', type: 'date' },
          { name: 'status', type: 'enum', enumValues: ['在读', '毕业', '退学'] },
        ],
      },
      {
        name: 'Course',
        fields: [
          { name: 'name', type: 'string', required: true },
          { name: 'code', type: 'string', unique: true },
          { name: 'credits', type: 'number' },
          { name: 'teacher', type: 'string' },
          { name: 'maxStudents', type: 'number' },
          { name: 'description', type: 'string' },
        ],
      },
      {
        name: 'Enrollment',
        fields: [
          { name: 'enrolledDate', type: 'date', required: true },
          { name: 'score', type: 'number' },
          { name: 'status', type: 'enum', enumValues: ['选课中', '在读', '已结课', '退选'] },
        ],
      },
    ],
    relations: [
      { source: 'Student', target: 'Enrollment', type: 'oneToMany' },
      { source: 'Course', target: 'Enrollment', type: 'oneToMany' },
    ],
  },
};

@Injectable()
export class TemplateService {
  private readonly logger = new Logger(TemplateService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly dynamicSchema: DynamicSchemaService,
  ) {}

  getTemplates() {
    return Object.entries(TEMPLATES).map(([id, tpl]) => ({
      id,
      name: tpl.name,
      entityCount: tpl.entities.length,
    }));
  }

  async applyTemplate(applicationId: string, templateName: string) {
    const tpl = TEMPLATES[templateName];
    if (!tpl) {
      throw new Error(`Template "${templateName}" not found`);
    }

    const app = await this.prisma.application.findUnique({ where: { id: applicationId } });
    if (!app) {
      throw new Error('Application not found');
    }

    const entityMap = new Map<string, string>(); // entityName → entityId

    // 1. Create entities and fields
    for (const entityDef of tpl.entities) {
      const tableName = entityDef.name.toLowerCase();
      const entity = await this.prisma.entity.create({
        data: {
          applicationId,
          name: entityDef.name,
          tableName,
          description: `Auto-generated from "${tpl.name}" template`,
        },
      });
      entityMap.set(entityDef.name, entity.id);

      for (const fieldDef of entityDef.fields) {
        await this.prisma.field.create({
          data: {
            entityId: entity.id,
            name: fieldDef.name,
            type: fieldDef.type,
            required: fieldDef.required ?? false,
            unique: fieldDef.unique ?? false,
            enumValues: (fieldDef.enumValues ?? null) as Prisma.InputJsonValue,
            defaultValue: null as string | null,
          },
        });
      }

      // Sync database table
      try {
        await this.dynamicSchema.createTable(tableName, entityDef.fields.map((f) => ({
          name: f.name,
          type: f.type,
        })));
        this.logger.log(`Created table "${tableName}"`);
      } catch (err) {
        this.logger.warn(`Could not create table "${tableName}": ${err}`);
      }
    }

    // 2. Create relations
    if (tpl.relations) {
      for (const rel of tpl.relations) {
        const sourceId = entityMap.get(rel.source);
        const targetId = entityMap.get(rel.target);
        if (sourceId && targetId) {
          await this.prisma.relation.create({
            data: {
              sourceEntityId: sourceId,
              targetEntityId: targetId,
              type: rel.type,
            },
          });
          this.logger.log(`Created relation: ${rel.source} → ${rel.target} (${rel.type})`);
        }
      }
    }

    // 3. Create a management page for each entity
    for (const entityDef of tpl.entities) {
      const entityId = entityMap.get(entityDef.name);
      if (!entityId) continue;

      const pageName = `${entityDef.name}管理`;
      const safePath = `/${entityDef.name.toLowerCase()}`;
      const nodeRootId = 'root-' + entityDef.name.toLowerCase();
      const nodeTitleId = 'title-' + entityDef.name.toLowerCase();
      const nodeTableId = 'table-' + entityDef.name.toLowerCase();

      // Build table columns as string array
      const columns = entityDef.fields.map((f) => f.name);

      const pageConfig = {
        rootId: nodeRootId,
        nodes: {
          [nodeRootId]: {
            id: nodeRootId,
            type: 'container',
            props: { className: 'p-6' },
            children: [nodeTitleId, nodeTableId],
            parentId: null,
          },
          [nodeTitleId]: {
            id: nodeTitleId,
            type: 'text',
            props: { content: pageName, variant: 'h2' },
            children: [],
            parentId: nodeRootId,
          },
          [nodeTableId]: {
            id: nodeTableId,
            type: 'table',
            props: { columns, pageSize: 20, entityId },
            children: [],
            parentId: nodeRootId,
          },
        },
        metadata: { title: pageName, width: 1440 },
      };

      await this.prisma.page.create({
        data: {
          applicationId,
          name: pageName,
          path: safePath,
          config: pageConfig as Prisma.InputJsonValue,
        },
      });
      this.logger.log(`Created page: ${pageName}`);
    }

    // 4. Create a form for each entity
    for (const entityDef of tpl.entities) {
      const formName = `${entityDef.name}表单`;
      const properties: Record<string, any> = {};
      const required: string[] = [];

      for (const f of entityDef.fields) {
        const propType = f.type === 'number' ? 'number' : f.type === 'boolean' ? 'boolean' : f.type === 'date' ? 'string' : 'string';
        const prop: any = { type: propType, title: f.name };
        if (f.enumValues) prop.enum = f.enumValues;
        if (f.required) required.push(f.name);
        properties[f.name] = prop;
      }

      const formSchema = {
        title: formName,
        type: 'object' as const,
        properties,
        required,
      };

      await this.prisma.form.create({
        data: {
          applicationId,
          name: formName,
          schema: formSchema as Prisma.InputJsonValue,
        },
      });
      this.logger.log(`Created form: ${formName}`);
    }

    // 5. Create a workflow for each entity (simple approval flow)
    for (const entityDef of tpl.entities) {
      const wfName = `${entityDef.name}审批流程`;
      const hasEnumStatus = entityDef.fields.some((f) => f.name === 'status' && f.enumValues);
      const workflowDefinition = {
        nodes: [
          { id: 'start-1', type: 'start', label: '开始', position: { x: 50, y: 200 }, config: {} },
          { id: 'approve-1', type: 'approval', label: '审批', position: { x: 300, y: 200 }, config: { approvalMode: 'or', assigneeType: 'role' } },
          { id: 'end-1', type: 'end', label: '结束', position: { x: 600, y: 200 }, config: {} },
        ],
        edges: [
          { id: 'e1', source: 'start-1', target: 'approve-1' },
          { id: 'e2', source: 'approve-1', target: 'end-1' },
        ],
      };

      await this.prisma.workflow.create({
        data: {
          applicationId,
          name: wfName,
          definition: workflowDefinition as Prisma.InputJsonValue,
        },
      });
      this.logger.log(`Created workflow: ${wfName}`);
    }

    return {
      success: true,
      entitiesCreated: tpl.entities.length,
      relationsCreated: tpl.relations?.length ?? 0,
      pagesCreated: tpl.entities.length,
      formsCreated: tpl.entities.length,
      workflowsCreated: tpl.entities.length,
    };
  }
}
