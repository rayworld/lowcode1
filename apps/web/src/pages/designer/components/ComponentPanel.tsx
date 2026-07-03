import { useEffect, useMemo } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { ComponentRegistry } from '@lowcode/designer-core';
import { Tabs, TabsContent, TabsList, TabsTrigger, ScrollArea } from '@lowcode/ui';
import { Layout, Type, Database, Puzzle } from 'lucide-react';
import type { ComponentDefinition } from '@lowcode/shared-types';

const groupIcons: Record<string, React.ReactNode> = {
  layout: <Layout className="h-4 w-4" />,
  form: <Type className="h-4 w-4" />,
  data: <Database className="h-4 w-4" />,
  business: <Puzzle className="h-4 w-4" />,
};

const groupLabels: Record<string, string> = {
  layout: '布局',
  form: '表单字段',
  data: '数据',
  business: '业务',
};

function DraggableComponent({ definition }: { definition: ComponentDefinition }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${definition.type}`,
    data: { componentType: definition.type, isPalette: true },
  });

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)`, opacity: isDragging ? 0.5 : 1 }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={style}
      className="flex cursor-grab items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm shadow-sm transition-colors hover:bg-accent active:cursor-grabbing"
    >
      {definition.icon && <span className="text-muted-foreground">{definition.icon}</span>}
      <span>{definition.name}</span>
    </div>
  );
}

export function ComponentPanel() {
  const registry = ComponentRegistry.getInstance();

  // Register default components
  useEffect(() => {
    registry.registerMany([
      {
        type: 'container',
        name: '容器',
        icon: '▢',
        group: 'layout',
        defaultProps: { className: '', padding: '16px' },
        schema: { type: 'object', properties: {} },
      },
      {
        type: 'row',
        name: '行容器',
        icon: '⇌',
        group: 'layout',
        defaultProps: { columns: 2, gap: '16px' },
        schema: { type: 'object', properties: {} },
      },
      {
        type: 'text',
        name: '文本',
        icon: 'T',
        group: 'form',
        defaultProps: { content: 'Text', variant: 'body' },
        schema: { type: 'object', properties: {} },
      },
      {
        type: 'text-input',
        name: '文本输入',
        icon: '✎',
        group: 'form',
        defaultProps: { label: '输入框', placeholder: '请输入...' },
        schema: { type: 'object', properties: {} },
      },
      {
        type: 'number-input',
        name: '数字输入',
        icon: '#',
        group: 'form',
        defaultProps: { label: '数字', placeholder: '0' },
        schema: { type: 'object', properties: {} },
      },
      {
        type: 'select',
        name: '下拉选择',
        icon: '▼',
        group: 'form',
        defaultProps: { label: '选择', options: ['选项1', '选项2'] },
        schema: { type: 'object', properties: {} },
      },
      {
        type: 'checkbox',
        name: '复选框',
        icon: '☑',
        group: 'form',
        defaultProps: { label: '复选框' },
        schema: { type: 'object', properties: {} },
      },
      {
        type: 'button',
        name: '按钮',
        icon: '⊡',
        group: 'form',
        defaultProps: { label: '按钮', variant: 'default' },
        schema: { type: 'object', properties: {} },
      },
      {
        type: 'table',
        name: '表格',
        icon: '⊞',
        group: 'data',
        defaultProps: { columns: [], pageSize: 10 },
        schema: { type: 'object', properties: {} },
      },
      {
        type: 'image',
        name: '图片',
        icon: '🖼',
        group: 'business',
        defaultProps: { src: '', alt: '' },
        schema: { type: 'object', properties: {} },
      },
    ]);
  }, []);

  const groups = useMemo(() => {
    const all = registry.getAll();
    const grouped: Record<string, ComponentDefinition[]> = {};
    all.forEach((def) => {
      if (!grouped[def.group]) grouped[def.group] = [];
      grouped[def.group].push(def);
    });
    return grouped;
  }, []);

  return (
    <div className="flex w-64 flex-col border-r bg-card">
      <div className="border-b px-4 py-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          组件
        </h3>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <Tabs defaultValue="layout">
          <TabsList className="mb-3 grid w-full grid-cols-4">
            {Object.keys(groups).map((group) => (
              <TabsTrigger key={group} value={group} className="px-2">
                {groupIcons[group]}
              </TabsTrigger>
            ))}
          </TabsList>
          {Object.entries(groups).map(([group, components]) => (
            <TabsContent key={group} value={group} className="mt-0">
              <p className="mb-2 text-xs font-medium text-muted-foreground">{groupLabels[group]}</p>
              <div className="space-y-1">
                {components.map((def) => (
                  <DraggableComponent key={def.type} definition={def} />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
