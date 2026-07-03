import { useMemo, useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { useDesignerStore, ComponentRegistry } from '@lowcode/designer-core';
import {
  PropertyPanel, PropertySection, PropertyRow,
  Input, Switch, Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue, Separator, Button, Tabs, TabsContent, TabsList, TabsTrigger,
} from '@lowcode/ui';
import { get } from '../../../lib/api';
import { DataBindingEditor } from './DataBindingEditor';
import { Settings2, Paintbrush, Code2, Cpu } from 'lucide-react';

/**
 * JSON Schema-driven property editor.
 * Auto-generates form controls based on the component's property schema.
 */
function SchemaDrivenEditor({
  schema,
  props,
  onPropChange,
}: {
  schema: Record<string, unknown>;
  props: Record<string, unknown>;
  onPropChange: (key: string, value: unknown) => void;
}) {
  const properties = (schema as any)?.properties as Record<string, any> | undefined;
  if (!properties || Object.keys(properties).length === 0) {
    // Use fallback: show all current props as simple fields
    return (
      <div className="space-y-2">
        {Object.entries(props).map(([key, value]) => (
          <PropertyRow key={key} label={key}>
            {typeof value === 'boolean' ? (
              <Switch checked={!!value} onCheckedChange={(v) => onPropChange(key, v)} />
            ) : (
              <Input
                value={String(value ?? '')}
                onChange={(e) => onPropChange(key, e.target.value)}
                className="h-7 text-xs"
              />
            )}
          </PropertyRow>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {Object.entries(properties).map(([key, propSchema]: [string, any]) => {
        const value = props[key] ?? propSchema.default ?? '';
        const enumValues = propSchema.enum;
        const isNumber = propSchema.type === 'number' || propSchema.type === 'integer';

        return (
          <PropertyRow key={key} label={propSchema.title || key}>
            {propSchema.type === 'boolean' ? (
              <Switch checked={!!value} onCheckedChange={(v) => onPropChange(key, v)} />
            ) : enumValues ? (
              <Select value={String(value)} onValueChange={(v) => onPropChange(key, v)}>
                <SelectTrigger className="h-7 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {enumValues.map((opt: string) => (
                    <SelectItem key={opt} value={opt} className="text-xs">{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : isNumber ? (
              <Input
                type="number"
                value={String(value ?? '')}
                onChange={(e) => onPropChange(key, Number(e.target.value))}
                className="h-7 text-xs"
              />
            ) : (
              <Input
                value={String(value ?? '')}
                onChange={(e) => onPropChange(key, e.target.value)}
                className="h-7 text-xs"
              />
            )}
          </PropertyRow>
        );
      })}
    </div>
  );
}

export function PropertiesPanel() {
  const { appId } = useParams<{ appId: string }>();
  const selectedNodeId = useDesignerStore((s) => s.selectedNodeId);
  const nodes = useDesignerStore((s) => s.nodes);
  const updateComponentProps = useDesignerStore((s) => s.updateComponentProps);

  const selectedNode = selectedNodeId ? nodes[selectedNodeId] : null;
  const definition = selectedNode
    ? ComponentRegistry.getInstance().get(selectedNode.type)
    : null;

  // Fetch entities for data binding from API
  const [entities, setEntities] = useState<Array<{ id: string; name: string; fields: Array<{ id: string; name: string; type: string }> }>>([]);
  useEffect(() => {
    if (!appId) return;
    get(`applications/${appId}/data-model/entities`).then((res: any) => {
      if (res.success) setEntities(res.data);
    }).catch(() => {});
  }, [appId]);

  const props = (selectedNode?.props ?? {}) as Record<string, unknown>;

  const updateProp = useCallback(
    (key: string, value: unknown) => {
      if (selectedNode) {
        updateComponentProps(selectedNode.id, { [key]: value });
      }
    },
    [selectedNode, updateComponentProps],
  );

  if (!selectedNode) {
    return (
      <PropertyPanel title="属性" empty />
    );
  }

  const schema = definition?.schema ?? {};

  return (
    <PropertyPanel title="属性" className="w-80">
      {/* Component Info */}
      <PropertySection title="组件信息">
        <PropertyRow label="类型">
          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-mono">
            {selectedNode.type}
          </span>
        </PropertyRow>
        <PropertyRow label="标识">
          <span className="truncate text-xs text-muted-foreground font-mono">{selectedNode.id}</span>
        </PropertyRow>
      </PropertySection>

      <Separator />

      {/* Tabbed Properties */}
      <Tabs defaultValue="properties">
        <TabsList className="w-full">
          <TabsTrigger value="properties" className="flex-1 text-xs">
            <Settings2 className="mr-1 h-3 w-3" /> 属性
          </TabsTrigger>
          <TabsTrigger value="style" className="flex-1 text-xs">
            <Paintbrush className="mr-1 h-3 w-3" /> 样式
          </TabsTrigger>
          <TabsTrigger value="binding" className="flex-1 text-xs">
            <Cpu className="mr-1 h-3 w-3" /> 数据
          </TabsTrigger>
          <TabsTrigger value="events" className="flex-1 text-xs">
            <Code2 className="mr-1 h-3 w-3" /> 事件
          </TabsTrigger>
        </TabsList>

        <TabsContent value="properties" className="mt-3">
          <SchemaDrivenEditor
            schema={schema}
            props={props}
            onPropChange={updateProp}
          />
        </TabsContent>

        <TabsContent value="style" className="mt-3">
          <div className="space-y-2">
            <PropertyRow label="宽度">
              <Input
                value={(props.width as string) || ''}
                onChange={(e) => updateProp('width', e.target.value || undefined)}
                placeholder="auto"
                className="h-7 text-xs"
              />
            </PropertyRow>
            <PropertyRow label="高度">
              <Input
                value={(props.height as string) || ''}
                onChange={(e) => updateProp('height', e.target.value || undefined)}
                placeholder="auto"
                className="h-7 text-xs"
              />
            </PropertyRow>
            <PropertyRow label="内边距">
              <Input
                value={(props.padding as string) || '16px'}
                onChange={(e) => updateProp('padding', e.target.value)}
                className="h-7 text-xs"
              />
            </PropertyRow>
            <PropertyRow label="隐藏">
              <Switch
                checked={!!props.hidden}
                onCheckedChange={(v) => updateProp('hidden', v || undefined)}
              />
            </PropertyRow>
          </div>
        </TabsContent>

        <TabsContent value="binding" className="mt-3">
          <DataBindingEditor
            value={(props.dataBinding as Record<string, unknown>) || null}
            onChange={(binding) => updateProp('dataBinding', binding)}
            entities={entities}
          />
          {entities.length === 0 && (
            <div className="mt-2 rounded-md bg-muted p-2 text-center">
              <p className="text-[10px] text-muted-foreground">
                尚未定义数据模型。在数据模型中创建实体以启用数据绑定。
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="events" className="mt-3">
          <div className="rounded-md border border-dashed p-3 text-center">
            <Code2 className="mx-auto mb-1 h-4 w-4 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">
              事件处理（onClick、onChange 等）将在集成代码编辑器后可用。
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </PropertyPanel>
  );
}
