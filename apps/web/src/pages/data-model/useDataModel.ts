import { useState, useCallback } from 'react';
import { get, post, patch, del } from '../../lib/api';
import type {
  EntityDefinition,
  FieldDefinition,
  RelationDefinition,
  FieldType,
  ApiResponse,
} from '@lowcode/shared-types';

interface UseDataModelReturn {
  entities: EntityDefinition[];
  loading: boolean;
  error: string | null;
  fetchEntities: (appId: string) => Promise<void>;
  createEntity: (appId: string, name: string, description?: string) => Promise<EntityDefinition | null>;
  updateEntity: (entityId: string, data: Partial<EntityDefinition>) => Promise<void>;
  deleteEntity: (entityId: string) => Promise<void>;
  addField: (entityId: string) => Promise<FieldDefinition | null>;
  updateField: (fieldId: string, data: Partial<FieldDefinition>) => Promise<void>;
  deleteField: (fieldId: string) => Promise<void>;
  createRelation: (sourceEntityId: string, targetEntityId: string, type: string) => Promise<RelationDefinition | null>;
  deleteRelation: (relationId: string) => Promise<void>;
}

export function useDataModel(appId: string | undefined): UseDataModelReturn {
  const [entities, setEntities] = useState<EntityDefinition[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEntities = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await get<EntityDefinition[]>(`applications/${id}/data-model/entities`);
      if (res.success) setEntities(res.data);
    } catch {
      setError('Failed to load entities');
    } finally {
      setLoading(false);
    }
  }, []);

  const createEntity = useCallback(async (id: string, name: string, description?: string) => {
    try {
      const res = await post<EntityDefinition>(`applications/${id}/data-model/entities`, { name, description });
      if (res.success) {
        setEntities((prev) => [...prev, res.data]);
        return res.data;
      }
    } catch {
      setError('Failed to create entity');
    }
    return null;
  }, []);

  const updateEntity = useCallback(async (entityId: string, data: Partial<EntityDefinition>) => {
    try {
      await patch(`applications/-/data-model/entities/${entityId}`, data);
      setEntities((prev) => prev.map((e) => (e.id === entityId ? { ...e, ...data } : e)));
    } catch {
      setError('Failed to update entity');
    }
  }, []);

  const deleteEntity = useCallback(async (entityId: string) => {
    try {
      await del(`applications/-/data-model/entities/${entityId}`);
      setEntities((prev) => prev.filter((e) => e.id !== entityId));
    } catch {
      setError('Failed to delete entity');
    }
  }, []);

  const addField = useCallback(async (entityId: string) => {
    try {
      const res = await post<FieldDefinition>(`applications/-/data-model/entities/${entityId}/fields`, {
        name: 'new_field',
        type: 'string',
      });
      if (res.success) {
        setEntities((prev) =>
          prev.map((e) => (e.id === entityId ? { ...e, fields: [...e.fields, res.data] } : e)),
        );
        return res.data;
      }
    } catch {
      setError('Failed to add field');
    }
    return null;
  }, []);

  const updateField = useCallback(async (fieldId: string, data: Partial<FieldDefinition>) => {
    try {
      await patch(`applications/-/data-model/fields/${fieldId}`, data);
      setEntities((prev) =>
        prev.map((e) => ({
          ...e,
          fields: e.fields.map((f) => (f.id === fieldId ? { ...f, ...data } : f)),
        })),
      );
    } catch {
      setError('Failed to update field');
    }
  }, []);

  const deleteField = useCallback(async (fieldId: string) => {
    try {
      await del(`applications/-/data-model/fields/${fieldId}`);
      setEntities((prev) =>
        prev.map((e) => ({ ...e, fields: e.fields.filter((f) => f.id !== fieldId) })),
      );
    } catch {
      setError('Failed to delete field');
    }
  }, []);

  const createRelation = useCallback(async (sourceEntityId: string, targetEntityId: string, type: string) => {
    try {
      const res = await post<RelationDefinition>('applications/-/data-model/relations', {
        sourceEntityId,
        targetEntityId,
        type,
      });
      if (res.success) {
        setEntities((prev) =>
          prev.map((e) =>
            e.id === sourceEntityId
              ? { ...e, relations: [...(e.relations || []), res.data] }
              : e,
          ),
        );
        return res.data;
      }
    } catch {
      setError('Failed to create relation');
    }
    return null;
  }, []);

  const deleteRelation = useCallback(async (relationId: string) => {
    try {
      await del(`applications/-/data-model/relations/${relationId}`);
      setEntities((prev) =>
        prev.map((e) => ({
          ...e,
          relations: (e.relations || []).filter((r) => r.id !== relationId),
        })),
      );
    } catch {
      setError('Failed to delete relation');
    }
  }, []);

  return {
    entities,
    loading,
    error,
    fetchEntities,
    createEntity,
    updateEntity,
    deleteEntity,
    addField,
    updateField,
    deleteField,
    createRelation,
    deleteRelation,
  };
}
