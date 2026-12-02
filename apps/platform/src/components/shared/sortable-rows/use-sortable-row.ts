import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { TMaybeNull } from '@shinefold/config/types';
import {
  useEffect,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';

import { useSortableRows } from './sortable-rows-context';

export const useSortableRow = (id: string) => {
  const { heldId, gripFocus, onGripKeyDown } = useSortableRows();
  const {
    isDragging,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
  } = useSortable({ id });
  const [gripButton, setGripButton] =
    useState<TMaybeNull<HTMLButtonElement>>(null);
  const isHeld = heldId === id;

  useEffect(() => {
    if (gripFocus?.id === id) {
      gripButton?.focus();
    }
  }, [gripFocus, id, gripButton]);

  const rowStyle: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return {
    rowRef: setNodeRef,
    rowStyle,
    isPlaceholder: isDragging,
    isHeld,
    gripRef: (button: TMaybeNull<HTMLButtonElement>) => {
      setGripButton(button);
      setActivatorNodeRef(button);
    },
    gripListeners: listeners,
    onGripKeyDown: (event: KeyboardEvent<HTMLButtonElement>) =>
      onGripKeyDown(id, event),
  };
};
