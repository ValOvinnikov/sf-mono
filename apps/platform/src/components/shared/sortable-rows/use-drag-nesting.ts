import type { DragMoveEvent } from '@dnd-kit/core';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useState } from 'react';

import type { TSortableRowsOrder } from './use-keyboard-reorder';

// About one indent step, so a drag that wanders sideways while reordering stays a reorder.
const NEST_DRAG_PX = 32;

export type TNestTarget = { parentId: string } | { isMovingOut: true };

export const useDragNesting = ({ ids, nesting }: TSortableRowsOrder) => {
  const [target, setTarget] = useState<TMaybeUndefined<TNestTarget>>();

  const findTarget = ({
    active,
    over,
    delta,
  }: DragMoveEvent): TMaybeUndefined<TNestTarget> => {
    const id = String(active.id);

    if (!nesting) return undefined;

    if (delta.x >= NEST_DRAG_PX) {
      const parentId =
        over && over.id !== active.id
          ? String(over.id)
          : ids[ids.indexOf(id) - 1];

      return parentId && nesting.canNestUnder(id, parentId)
        ? { parentId }
        : undefined;
    }

    return delta.x <= -NEST_DRAG_PX && nesting.canMoveOut(id)
      ? { isMovingOut: true }
      : undefined;
  };

  const settleNesting = (id: string): boolean => {
    setTarget(undefined);

    if (!nesting || !target) return false;

    if ('parentId' in target) {
      nesting.onNestUnder(id, target.parentId);
    } else {
      nesting.onMoveOut(id);
    }

    return true;
  };

  return {
    nestTargetId: target && 'parentId' in target ? target.parentId : undefined,
    onDragMove: (event: DragMoveEvent) => setTarget(findTarget(event)),
    cancelNesting: () => setTarget(undefined),
    settleNesting,
  };
};
