import { useDroppable } from '@dnd-kit/core';
import { useDesignerStore, ComponentRenderer } from '@lowcode/designer-core';
import { cn } from '@lowcode/ui';

function CanvasNode({ nodeId, depth = 0 }: { nodeId: string; depth?: number }) {
  const node = useDesignerStore((s) => s.nodes[nodeId]);
  const selectedNodeId = useDesignerStore((s) => s.selectedNodeId);
  const selectComponent = useDesignerStore((s) => s.selectComponent);
  const getChildren = useDesignerStore((s) => s.getChildren);

  if (!node) return null;

  const children = getChildren(nodeId);
  const isSelected = selectedNodeId === nodeId;

  return (
    <div
      className={cn(
        'group relative transition-all',
        isSelected && 'ring-2 ring-primary ring-offset-1',
      )}
      onClick={(e) => {
        e.stopPropagation();
        selectComponent(nodeId);
      }}
    >
      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute -top-3 left-0 z-10 rounded bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">
          {node.type}
        </div>
      )}

      {/* Hover outline */}
      <div className="hover-outline" />

      {/* Render the actual component */}
      <ComponentRenderer type={node.type} props={node.props as Record<string, unknown>} />

      {/* Children */}
      {children.length > 0 && (
        <div className="space-y-2">
          {children.map((child) => (
            <CanvasNode key={child.id} nodeId={child.id} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

function DroppableCanvasRoot({ children }: { children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'canvas-root' });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'min-h-[600px] w-full max-w-4xl rounded-lg border bg-card p-6 shadow-sm transition-all',
        isOver && 'border-primary bg-primary/5 shadow-lg shadow-primary/10',
      )}
    >
      {children}
    </div>
  );
}

export function Canvas() {
  const rootId = useDesignerStore((s) => s.rootId);
  const selectComponent = useDesignerStore((s) => s.selectComponent);

  return (
    <div className="flex flex-1 items-start justify-center overflow-auto bg-muted/20 p-8">
      <DroppableCanvasRoot>
        {rootId ? (
          <div onClick={() => selectComponent(null)}>
            <CanvasNode nodeId={rootId} />
          </div>
        ) : (
          <div
            className="flex flex-col items-center justify-center py-20 text-center"
            onClick={() => selectComponent(null)}
          >
            <div className="mb-4 rounded-full bg-muted p-4">
              <svg className="h-8 w-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <p className="text-lg font-medium text-muted-foreground">空白画布</p>
            <p className="mt-1 text-sm text-muted-foreground">
              从左侧面板拖拽组件开始构建页面
            </p>
            <div className="mt-4 flex gap-2 text-xs text-muted-foreground">
              <span className="rounded-md bg-muted px-2 py-1">布局</span>
              <span className="rounded-md bg-muted px-2 py-1">表单字段</span>
              <span className="rounded-md bg-muted px-2 py-1">数据</span>
            </div>
          </div>
        )}
      </DroppableCanvasRoot>
    </div>
  );
}
