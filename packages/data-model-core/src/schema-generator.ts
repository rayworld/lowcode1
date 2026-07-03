import type { EntityDefinition, FieldDefinition } from '@lowcode/shared-types';

/**
 * Generate Prisma schema string from entity definitions.
 */
export function generatePrismaSchema(entities: EntityDefinition[]): string {
  const lines: string[] = [];
  lines.push('// Auto-generated Prisma Schema');
  lines.push('generator client {');
  lines.push('  provider = "prisma-client-js"');
  lines.push('}');
  lines.push('');
  lines.push('datasource db {');
  lines.push('  provider = "postgresql"');
  lines.push('  url      = env("DATABASE_URL")');
  lines.push('}');
  lines.push('');

  for (const entity of entities) {
    lines.push(`model ${entity.name} {`);
    lines.push(`  id        String   @id @default(uuid())`);

    for (const field of entity.fields) {
      lines.push(`  ${field.name} ${getPrismaType(field)}${getFieldAttributes(field)}`);
    }

    // Relations
    if (entity.relations) {
      for (const rel of entity.relations) {
        const isSource = rel.sourceEntityId === entity.id;
        const targetName = isSource
          ? entities.find((e) => e.id === rel.targetEntityId)?.name ?? 'Unknown'
          : entities.find((e) => e.id === rel.sourceEntityId)?.name ?? 'Unknown';

        if (rel.type === 'oneToMany') {
          if (isSource) {
            lines.push(`  ${targetName.toLowerCase()} ${targetName}[] @relation("${rel.id}")`);
          } else {
            const fieldName = rel.sourceField || `${entity.name.toLowerCase()}Id`;
            lines.push(`  ${fieldName} String`);
            lines.push(`  ${entity.name.toLowerCase()} ${entity.name} @relation("${rel.id}", fields: [${fieldName}], references: [id])`);
          }
        }
      }
    }

    lines.push(`  createdAt DateTime @default(now())`);
    lines.push(`  updatedAt DateTime @updatedAt`);
    lines.push('}');
    lines.push('');
  }

  return lines.join('\n');
}

function getPrismaType(field: FieldDefinition): string {
  switch (field.type) {
    case 'string': return 'String';
    case 'number': return 'Float';
    case 'boolean': return 'Boolean';
    case 'date': return 'DateTime';
    case 'enum': return field.name;  // Would need enum generation
    case 'json': return 'Json';
    default: return 'String';
  }
}

function getFieldAttributes(field: FieldDefinition): string {
  const attrs: string[] = [];
  if (field.required) attrs.push('');
  else attrs.push('?');
  if (field.unique) attrs.push(' @unique');
  if (field.defaultValue) attrs.push(` @default(${field.defaultValue})`);
  return attrs.join('');
}
