import { type ReactNode, useCallback, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  type DragStartEvent,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { useDesignerStore } from './DesignerStore';

interface DnDEngineProps {
  children: ReactNode;
  onDragStart?: (event: DragStartEvent) => void;
  onDragEnd?: (event: DragEndEvent) => void;
  overlayComponent?: ReactNode;
}

function DnDEngine({ children, onDragStart, onDragEnd, overlayComponent }: DnDEngineProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      onDragStart?.(event);
    },
    [onDragStart],
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      onDragEnd?.(event);
    },
    [onDragEnd],
  );

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      {children}
      <DragOverlay dropAnimation={null}>
        {overlayComponent ? overlayComponent : null}
      </DragOverlay>
    </DndContext>
  );
}

export { DnDEngine };
export type { DnDEngineProps };
