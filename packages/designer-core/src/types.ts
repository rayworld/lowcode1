import type { ComponentNode, ComponentDefinition } from '@lowcode/shared-types';

export type { ComponentNode, ComponentDefinition };

export interface DragItem {
  type: string;
  componentType: string;
}

export interface DropResult {
  id: string;
  parentId: string;
  index: number;
}

export interface DesignerState {
  rootId: string | null;
  nodes: Record<string, ComponentNode>;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  history: Array<{ nodes: Record<string, ComponentNode> }>;
  historyIndex: number;
}

export interface DesignerActions {
  addComponent: (type: string, parentId: string, index?: number) => string;
  removeComponent: (id: string) => void;
  updateComponentProps: (id: string, props: Record<string, unknown>) => void;
  moveComponent: (id: string, newParentId: string, newIndex: number) => void;
  selectComponent: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
  getSelectedComponent: () => ComponentNode | null;
}
