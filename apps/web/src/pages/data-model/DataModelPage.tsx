import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams } from 'react-router';
import { Button, Input, Tabs, TabsContent, TabsList, TabsTrigger, toast, cn, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@lowcode/ui';
import { useDataModel } from './useDataModel';
import { RelationDiagram } from './components/RelationDiagram';
import { ApiPreviewPanel } from './components/ApiPreviewPanel';
import { Plus, Database, Settings2, Trash2, GripVertical, Eye } from 'lucide-react';
import type { FieldDefinition, FieldType } from '@lowcode/shared-types';

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: 'string', label: '文本' },
  { value: 'number', label: '数字' },
  { value: 'boolean', label: '布尔' },
  { value: 'date', label: '日期' },
  { value: 'enum', label: '枚举' },
  { value: 'json', label: 'JSON' },
];

function FieldRow({
  field,
  onChange,
  onDelete,
}: {
  field: FieldDefinition;
  onChange: (updates: Partial<FieldDefinition>) => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [localLabel, setLocalLabel] = useState(field.label || '');
  const [enumText, setEnumText] = useState(() => {
    const vals = field.enumValues;
    return Array.isArray(vals) ? vals.join(', ') : typeof vals === 'string' ? vals : '';
  });

  // Sync localLabel when field prop changes
  useEffect(() => {
    setLocalLabel(field.label || '');
  }, [field.label]);

  // Debounced label update
  const labelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleLabelChange = (value: string) => {
    setLocalLabel(value);
    if (labelTimer.current) clearTimeout(labelTimer.current);
    labelTimer.current = setTimeout(() => {
      onChange({ label: value || null });
    }, 300);
  };

  const handleEnumChange = (text: string) => {
    setEnumText(text);
    const values = text.split(',').map((v) => v.trim()).filter(Boolean);
    onChange({ enumValues: values.length > 0 ? values : null });
  };

  return (
    <div className="group rounded-md border bg-card hover:shadow-sm transition-shadow">
      <div className="flex items-center gap-2 px-3 py-2">
        <GripVertical className="h-3.5 w-3.5 cursor-grab text-muted-foreground opacity-0 group-hover:opacity-100" />
        <Input
          value={field.name}
          onChange={(e) => onChange({ name: e.target.value })}
          className="h-7 w-28 text-xs font-mono"
          placeholder="field_name"
        />
        <Input
          value={localLabel}
          onChange={(e) => handleLabelChange(e.target.value)}
          className="h-7 w-28 text-xs"
          placeholder="显示名称"
        />
        <select
          value={field.type}
          onChange={(e) => onChange({ type: e.target.value as FieldType })}
          className="h-7 rounded-md border border-input bg-transparent px-2 text-xs"
        >
          {FIELD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <label className="flex items-center gap-1 cursor-pointer hover:text-foreground">
            <input type="checkbox" checked={field.required} onChange={(e) => onChange({ required: e.target.checked })} className="rounded" />
            必填
          </label>
          <label className="flex items-center gap-1 cursor-pointer hover:text-foreground">
            <input type="checkbox" checked={field.unique} onChange={(e) => onChange({ unique: e.target.checked })} className="rounded" />
            唯一
          </label>
        </div>
        <button onClick={() => setExpanded(!expanded)} className="ml-auto p-1 text-muted-foreground hover:text-foreground">
          <Settings2 className="h-3.5 w-3.5" />
        </button>
        <button onClick={onDelete} className="p-1 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {expanded && (
        <div className="border-t px-3 py-2">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">默认值</label>
              <Input
                value={field.defaultValue || ''}
                onChange={(e) => onChange({ defaultValue: e.target.value || null })}
                className="h-7 text-xs"
                placeholder="null"
              />
            </div>
            {(field.type === 'number' || field.type === 'integer') && (
              <>
                <div className="space-y-1">
                  <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">最小值</label>
                  <Input
                    type="number"
                    value={field.min ?? ''}
                    onChange={(e) => onChange({ min: e.target.value ? Number(e.target.value) : null })}
                    className="h-7 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">最大值</label>
                  <Input
                    type="number"
                    value={field.max ?? ''}
                    onChange={(e) => onChange({ max: e.target.value ? Number(e.target.value) : null })}
                    className="h-7 text-xs"
                  />
                </div>
              </>
            )}
            {field.type === 'enum' && (
              <div className="col-span-3 space-y-1">
                <label className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">枚举值（逗号分隔）</label>
                <Input
                  value={enumText}
                  onChange={(e) => handleEnumChange(e.target.value)}
                  className="h-7 text-xs"
                  placeholder="value1, value2, value3"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function EntityEditor({
  entity,
  onUpdate,
  onDelete,
  onAddField,
  onUpdateField,
  onDeleteField,
}: {
  entity: { id: string; name: string; tableName: string; fields: FieldDefinition[] };
  onUpdate: (data: Partial<typeof entity>) => void;
  onDelete: () => void;
  onAddField: () => void;
  onUpdateField: (fieldId: string, data: Partial<FieldDefinition>) => void;
  onDeleteField: (fieldId: string) => void;
}) {
  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Input
              value={entity.name}
              onChange={(e) => onUpdate({ name: e.target.value })}
              className="h-8 w-48 text-xl font-bold"
            />
            <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground font-mono">
              {entity.tableName}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={onDelete} className="text-destructive">
              <Trash2 className="mr-1 h-3.5 w-3.5" />
              删除
            </Button>
          </div>
        </div>
      </div>

      {/* Fields */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-medium">字段 ({(entity.fields || []).length})</h3>
        <Button size="sm" onClick={onAddField}>
          <Plus className="mr-1 h-3.5 w-3.5" /> 添加字段
        </Button>
      </div>

      <div className="space-y-1.5">
        {(entity.fields || []).map((field) => (
          <FieldRow
            key={field.id}
            field={field}
            onChange={(updates) => onUpdateField(field.id, updates)}
            onDelete={() => onDeleteField(field.id)}
          />
        ))}
        {(entity.fields || []).length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-8">
            <Database className="mb-2 h-6 w-6 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">暂无字段</p>
            <Button size="sm" variant="outline" className="mt-2" onClick={onAddField}>
              <Plus className="mr-1 h-3 w-3" /> 添加首个字段
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function DataModelPage() {
  const { appId } = useParams<{ appId: string }>();
  const {
    entities, loading, fetchEntities,
    createEntity, updateEntity, deleteEntity,
    addField, updateField, deleteField,
    createRelation, deleteRelation,
  } = useDataModel(appId);

  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [showNewEntity, setShowNewEntity] = useState(false);
  const [newEntityName, setNewEntityName] = useState('');
  const [activeTab, setActiveTab] = useState('fields');

  const selectedEntity = entities.find((e) => e.id === selectedEntityId);

  useEffect(() => {
    if (appId) fetchEntities(appId);
  }, [appId, fetchEntities]);

  const handleCreateEntity = async () => {
    if (!newEntityName.trim() || !appId) return;
    const entity = await createEntity(appId, newEntityName);
    if (entity) {
      setSelectedEntityId(entity.id);
      setNewEntityName('');
      setShowNewEntity(false);
      toast({ title: '实体已创建', variant: 'success' });
    }
  };

  const handleAddField = async () => {
    if (!selectedEntityId) return;
    const field = await addField(selectedEntityId);
    if (field) toast({ title: '字段已添加' });
  };

  // Debounced field update
  const handleUpdateField = useCallback(
    (fieldId: string, data: Partial<FieldDefinition>) => {
      updateField(fieldId, data);
    },
    [updateField],
  );

  if (loading && entities.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">加载数据模型...</p>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Entity List Sidebar */}
      <div className="flex w-64 flex-col border-r bg-card">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            实体
          </h3>
          <Button size="sm" variant="ghost" onClick={() => setShowNewEntity(true)}>
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {showNewEntity && (
            <div className="mb-2 rounded-md border p-2">
              <Input
                value={newEntityName}
                onChange={(e) => setNewEntityName(e.target.value)}
                placeholder="实体名称"
                className="mb-2 h-7 text-xs"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleCreateEntity()}
              />
              <div className="flex gap-1">
                <Button size="sm" className="flex-1" onClick={handleCreateEntity}>创建</Button>
                <Button size="sm" variant="ghost" onClick={() => { setShowNewEntity(false); setNewEntityName(''); }}>取消</Button>
              </div>
            </div>
          )}

          <div className="space-y-0.5">
            {(entities || []).map((entity, idx) => (
              <div key={entity.id}>
                <button
                  onClick={() => { setSelectedEntityId(entity.id); setActiveTab('fields'); }}
                  className={cn(
                    'w-full rounded-md px-3 py-2 text-left text-sm transition-colors flex items-center gap-2',
                    selectedEntityId === entity.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-accent',
                  )}
                >
                  <Database className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate flex-1">{entity.name}</span>
                  <span className="text-xs opacity-60">{(entity.fields || []).length}</span>
                </button>
              </div>
            ))}
            {entities.length === 0 && !showNewEntity && (
              <div className="px-3 py-4 text-center">
                <p className="text-xs text-muted-foreground">暂无实体</p>
                <Button size="sm" variant="ghost" className="mt-1" onClick={() => setShowNewEntity(true)}>
                  <Plus className="mr-1 h-3 w-3" /> 创建实体
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Entity count footer */}
        <div className="border-t px-4 py-2">
          <p className="text-xs text-muted-foreground">
            {entities.length} 个实体 ·{' '}
            {entities.reduce((sum, e) => sum + (e.fields || []).length, 0)} 个字段
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {selectedEntity ? (
          <>
            {/* Tab bar */}
            <div className="border-b px-4 py-2">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                  <TabsTrigger value="fields">字段</TabsTrigger>
                  <TabsTrigger value="relations">关系</TabsTrigger>
                  <TabsTrigger value="api">API 预览</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'fields' && (
                <EntityEditor
                  entity={selectedEntity}
                  onUpdate={(data) => updateEntity(selectedEntity.id, data)}
                  onDelete={async () => {
                    await deleteEntity(selectedEntity.id);
                    setSelectedEntityId(null);
                    toast({ title: '实体已删除' });
                  }}
                  onAddField={handleAddField}
                  onUpdateField={handleUpdateField}
                  onDeleteField={(fieldId) => deleteField(fieldId)}
                />
              )}

              {activeTab === 'relations' && (
                <RelationDiagram
                  entities={entities}
                  onCreateRelation={createRelation}
                  onDeleteRelation={deleteRelation}
                />
              )}

              {activeTab === 'api' && (
                <ApiPreviewPanel entities={entities} />
              )}
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <Database className="mx-auto mb-3 h-12 w-12 text-muted-foreground/50" />
              <p className="text-lg font-medium text-muted-foreground">选择或创建实体</p>
              <p className="mt-1 text-sm text-muted-foreground">
                定义数据模型以开始使用
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
