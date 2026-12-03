import { arrayMove } from '@dnd-kit/sortable';
import { useAnnounce } from '@platform/components/shared/live-region';
import { KEY } from '@platform/constants/keyboard';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useState, type KeyboardEvent } from 'react';

import type { TGripFocus, TSortableRowsContext } from './sortable-rows-context';

export type TSortableRowsNesting = {
  canNestUnder: (id: string, parentId: string) => boolean;
  canMoveOut: (id: string) => boolean;
  onNestUnder: (id: string, parentId: string) => void;
  onMoveOut: (id: string) => void;
};

export type TSortableRowsOrder = {
  ids: readonly string[];
  titleOf: (id: string) => string;
  onMove: (from: number, to: number) => void;
  onSettle?: (ids: readonly string[]) => void;
  nesting?: TSortableRowsNesting;
};

type THeld = { id: string; startIndex: number };

const PICK_KEYS: readonly string[] = [KEY.SPACE, KEY.ENTER];

const OFFSET_BY_KEY: Partial<Record<string, number>> = {
  [KEY.ARROW_UP]: -1,
  [KEY.ARROW_DOWN]: 1,
};

export const useKeyboardReorder = ({
  ids,
  titleOf,
  onMove,
  onSettle,
  nesting,
}: TSortableRowsOrder): TSortableRowsContext => {
  const t = useTranslations('sortableRows');
  const announce = useAnnounce();
  const [held, setHeld] = useState<TMaybeUndefined<THeld>>(undefined);
  const [gripFocus, setGripFocus] =
    useState<TMaybeUndefined<TGripFocus>>(undefined);
  const keepGripFocus = (id: string) => setGripFocus({ id });
  const total = ids.length;
  const toValues = (id: string, index: number) => ({
    title: titleOf(id),
    position: index + 1,
    total,
  });

  const move = (id: string, offset: number) => {
    const from = ids.indexOf(id);
    const to = from + offset;

    if (from === -1 || to < 0 || to >= total) {
      return;
    }

    onMove(from, to);
    announce(t('moved', toValues(id, to)));

    if (!held) onSettle?.(arrayMove([...ids], from, to));
  };

  const nest = (id: string, key: string): boolean => {
    const parentId = ids[ids.indexOf(id) - 1];

    if (
      key === KEY.ARROW_RIGHT &&
      parentId &&
      nesting?.canNestUnder(id, parentId)
    ) {
      nesting.onNestUnder(id, parentId);
      return true;
    }

    if (key === KEY.ARROW_LEFT && nesting?.canMoveOut(id)) {
      nesting.onMoveOut(id);
      return true;
    }

    return false;
  };

  const onGripKeyDown = (id: string, event: KeyboardEvent<HTMLElement>) => {
    const index = ids.indexOf(id);
    const offset = OFFSET_BY_KEY[event.key];

    if (PICK_KEYS.includes(event.key)) {
      event.preventDefault();
      keepGripFocus(id);
      setHeld(held ? undefined : { id, startIndex: index });
      announce(
        held
          ? t('dropped', toValues(held.id, ids.indexOf(held.id)))
          : t('pickedUp', toValues(id, index)),
      );

      if (held && held.startIndex !== ids.indexOf(held.id)) onSettle?.(ids);
      return;
    }

    if (held?.id !== id) {
      return;
    }

    if (nest(id, event.key)) {
      event.preventDefault();
      setHeld(undefined);
      return;
    }

    if (offset) {
      event.preventDefault();
      move(id, offset);
      keepGripFocus(id);
      return;
    }

    if (event.key === KEY.ESCAPE) {
      event.preventDefault();
      onMove(index, held.startIndex);
      setHeld(undefined);
      keepGripFocus(id);
      announce(t('cancelled'));
    }
  };

  return { heldId: held?.id, gripFocus, onGripKeyDown, move };
};
