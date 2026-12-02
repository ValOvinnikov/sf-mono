'use client';

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState, type ReactNode } from 'react';

import { SortableRowsContext } from './sortable-rows-context';
import {
  useKeyboardReorder,
  type TSortableRowsOrder,
} from './use-keyboard-reorder';

type TSortableRowsProps = TSortableRowsOrder & {
  renderOverlay: (id: string) => ReactNode;
  children: ReactNode;
};

// A few pixels of travel keeps a click on the grip from starting a drag.
const DRAG_DISTANCE_PX = 4;

const SILENT_ANNOUNCEMENTS = {
  onDragStart: () => undefined,
  onDragOver: () => undefined,
  onDragEnd: () => undefined,
  onDragCancel: () => undefined,
};

export const SortableRows = ({
  renderOverlay,
  children,
  ...order
}: TSortableRowsProps) => {
  const { ids, onMove } = order;
  const keyboard = useKeyboardReorder(order);
  const [draggedId, setDraggedId] = useState<TMaybeUndefined<string>>();
  const [detachedContainer] = useState(() =>
    typeof document === 'undefined' ? undefined : document.createElement('div'),
  );
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_DISTANCE_PX },
    }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDraggedId(undefined);

    if (over && active.id !== over.id) {
      onMove(ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
    }
  };

  return (
    <SortableRowsContext value={keyboard}>
      <DndContext
        sensors={sensors}
        // Announcements go through the shared live region, so dnd-kit's own stays out of the page.
        accessibility={{
          announcements: SILENT_ANNOUNCEMENTS,
          screenReaderInstructions: { draggable: '' },
          container: detachedContainer,
        }}
        onDragStart={({ active }) => setDraggedId(String(active.id))}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setDraggedId(undefined)}
      >
        <SortableContext
          items={[...ids]}
          strategy={verticalListSortingStrategy}
        >
          {children}
        </SortableContext>
        <DragOverlay>{draggedId && renderOverlay(draggedId)}</DragOverlay>
      </DndContext>
    </SortableRowsContext>
  );
};
