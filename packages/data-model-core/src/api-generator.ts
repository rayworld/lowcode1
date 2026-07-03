import type { EntityDefinition } from '@lowcode/shared-types';

/**
 * Generate REST API endpoints and route definitions from entity definitions.
 */
export function generateRestApi(entity: EntityDefinition, basePath: string) {
  const endpoints = [
    {
      method: 'GET',
      path: `${basePath}/${entity.tableName}`,
      summary: `List ${entity.name}`,
      operationId: `list${entity.name}`,
    },
    {
      method: 'GET',
      path: `${basePath}/${entity.tableName}/:id`,
      summary: `Get ${entity.name} by ID`,
      operationId: `get${entity.name}ById`,
    },
    {
      method: 'POST',
      path: `${basePath}/${entity.tableName}`,
      summary: `Create ${entity.name}`,
      operationId: `create${entity.name}`,
    },
    {
      method: 'PATCH',
      path: `${basePath}/${entity.tableName}/:id`,
      summary: `Update ${entity.name}`,
      operationId: `update${entity.name}`,
    },
    {
      method: 'DELETE',
      path: `${basePath}/${entity.tableName}/:id`,
      summary: `Delete ${entity.name}`,
      operationId: `delete${entity.name}`,
    },
  ];

  return {
    entityName: entity.name,
    tableName: entity.tableName,
    endpoints,
    dto: {
      create: generateDtoFields(entity, 'create'),
      update: generateDtoFields(entity, 'update'),
    },
  };
}

function generateDtoFields(entity: EntityDefinition, type: 'create' | 'update') {
  return entity.fields
    .filter((f) => f.name !== 'id')
    .map((f) => ({
      name: f.name,
      type: f.type,
      required: type === 'create' ? f.required : false,
    }));
}
