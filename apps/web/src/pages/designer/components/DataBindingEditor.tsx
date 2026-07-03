import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Input, Switch, Button, Separator } from '@lowcode/ui';
import { Database, Link2, Unlink } from 'lucide-react';

interface EntityField {
  entityName: string;
  entityId: string;
  fieldName: string;
  fieldType: string;
}

interface DataBindingEditorProps {
  value: Record<string, unknown> | null;
  onChange: (binding: Record<string, unknown> | null) => void;
  entities?: Array<{ id: string; name: string; fields: Array<{ id: string; name: string; type: string }> }>;
  label?: string;
}

export function DataBindingEditor({
  value,
  onChange,
  entities = [],
  label = '数据绑定',
}: DataBindingEditorProps) {
  const [isBound, setIsBound] = useState(!!value);
  const [selectedEntity, setSelectedEntity] = useState(value?.entityId as string || '');
  const [selectedField, setSelectedField] = useState(value?.fieldName as string || '');

  const currentEntity = entities.find((e) => e.id === selectedEntity);

  const handleEntityChange = (entityId: string) => {
    setSelectedEntity(entityId);
    setSelectedField('');
    onChange({ entityId, fieldName: '', fieldType: '' });
  };

  const handleFieldChange = (fieldName: string) => {
    setSelectedField(fieldName);
    const field = currentEntity?.fields.find((f) => f.name === fieldName);
    onChange({
      entityId: selectedEntity,
      fieldName,
      fieldType: field?.type || 'string',
    });
  };

  if (!isBound) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{label}</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 text-xs gap-1"
            onClick={() => { setIsBound(true); onChange({}); }}
          >
            <Link2 className="h-3 w-3" /> 绑定数据
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 rounded-md border bg-muted/30 p-2">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1 text-xs font-medium">
          <Database className="h-3 w-3" />
          {label}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 text-xs gap-1"
          onClick={() => { setIsBound(false); onChange(null); }}
        >
          <Unlink className="h-3 w-3" /> 解绑
        </Button>
      </div>
      <Separator />
      <div className="space-y-2">
        <div className="space-y-1">
          <label className="text-[10px] font-medium uppercase text-muted-foreground">实体</label>
          <Select value={selectedEntity} onValueChange={handleEntityChange}>
            <SelectTrigger className="h-7 text-xs">
              <SelectValue placeholder="选择实体..." />
            </SelectTrigger>
            <SelectContent>
              {entities.map((e) => (
                <SelectItem key={e.id} value={e.id} className="text-xs">{e.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {currentEntity && (
          <div className="space-y-1">
            <label className="text-[10px] font-medium uppercase text-muted-foreground">字段</label>
            <Select value={selectedField} onValueChange={handleFieldChange}>
              <SelectTrigger className="h-7 text-xs">
                <SelectValue placeholder="选择字段..." />
              </SelectTrigger>
              <SelectContent>
                {currentEntity.fields.map((f) => (
                  <SelectItem key={f.id} value={f.name} className="text-xs">
                    <span className="flex items-center gap-2">
                      <span>{f.label || f.name}</span>
                      <span className="text-[10px] text-muted-foreground">{f.type}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
    </div>
  );
}
