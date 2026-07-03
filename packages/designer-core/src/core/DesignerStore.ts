import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { ComponentNode } from '@lowcode/shared-types';

interface DesignerStore {
  rootId: string | null;
  nodes: Record<string, ComponentNode>;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  past: Array<Record<string, ComponentNode>>;
  future: Array<Record<string, ComponentNode>>;

  // Actions
  addComponent: (node: ComponentNode) => void;
  removeComponent: (id: string) => void;
  updateComponentProps: (id: string, props: Record<string, unknown>) => void;
  moveComponent: (id: string, newParentId: string, newIndex: number) => void;
  selectComponent: (id: string | null) => void;
  setHoveredComponent: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
  getSelectedComponent: () => ComponentNode | null;
  getComponent: (id: string) => ComponentNode | undefined;
  getChildren: (parentId: string) => ComponentNode[];
}

const useDesignerStore = create<DesignerStore>()(
  immer((set, get) => ({
    rootId: null,
    nodes: {},
    selectedNodeId: null,
    hoveredNodeId: null,
    past: [],
    future: [],

    addComponent: (node) =>
      set((state) => {
        state.past.push({ ...state.nodes });
        state.future = [];
        state.nodes[node.id] = node;
        if (!state.rootId) {
          state.rootId = node.id;
        }
        // Add to parent's children if parent exists
        if (node.parentId && state.nodes[node.parentId]) {
          state.nodes[node.parentId].children.push(node.id);
        }
      }),

    removeComponent: (id) =>
      set((state) => {
        state.past.push({ ...state.nodes });
        state.future = [];
        const node = state.nodes[id];
        if (node) {
          // Remove children recursively
          const removeChildren = (parentId: string) => {
            const children = Object.values(state.nodes).filter(
              (n) => n.parentId === parentId,
            );
            children.forEach((child) => {
              removeChildren(child.id);
              delete state.nodes[child.id];
            });
          };
          removeChildren(id);
          // Remove from parent's children
          if (node.parentId && state.nodes[node.parentId]) {
            const parent = state.nodes[node.parentId];
            parent.children = parent.children.filter((childId) => childId !== id);
          }
          delete state.nodes[id];
        }
        if (state.selectedNodeId === id) {
          state.selectedNodeId = null;
        }
      }),

    updateComponentProps: (id, props) =>
      set((state) => {
        state.past.push({ ...state.nodes });
        state.future = [];
        const node = state.nodes[id];
        if (node) {
          node.props = { ...node.props, ...props };
        }
      }),

    moveComponent: (id, newParentId, newIndex) =>
      set((state) => {
        state.past.push({ ...state.nodes });
        state.future = [];
        const node = state.nodes[id];
        if (!node) return;

        // Remove from old parent
        if (node.parentId && state.nodes[node.parentId]) {
          const oldParent = state.nodes[node.parentId];
          oldParent.children = oldParent.children.filter((childId) => childId !== id);
        }

        // Add to new parent
        node.parentId = newParentId;
        const newParent = state.nodes[newParentId];
        if (newParent) {
          newParent.children.splice(newIndex, 0, id);
        }
      }),

    selectComponent: (id) =>
      set((state) => {
        state.selectedNodeId = id;
      }),

    setHoveredComponent: (id) =>
      set((state) => {
        state.hoveredNodeId = id;
      }),

    undo: () =>
      set((state) => {
        if (state.past.length > 0) {
          state.future.push({ ...state.nodes });
          const previous = state.past.pop()!;
          state.nodes = previous;
        }
      }),

    redo: () =>
      set((state) => {
        if (state.future.length > 0) {
          state.past.push({ ...state.nodes });
          const next = state.future.pop()!;
          state.nodes = next;
        }
      }),

    getSelectedComponent: () => {
      const { selectedNodeId, nodes } = get();
      return selectedNodeId ? nodes[selectedNodeId] ?? null : null;
    },

    getComponent: (id) => {
      return get().nodes[id];
    },

    getChildren: (parentId) => {
      const { nodes } = get();
      const parent = nodes[parentId];
      if (!parent) return [];
      return parent.children.map((childId) => nodes[childId]).filter(Boolean);
    },
  })),
);

export { useDesignerStore };
