import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext, type KeyboardEvent } from 'react';

export type TGripFocus = { id: string };

export type TSortableRowsContext = {
  heldId: TMaybeUndefined<string>;
  gripFocus: TMaybeUndefined<TGripFocus>;
  nestTargetId?: TMaybeUndefined<string>;
  onGripKeyDown: (id: string, event: KeyboardEvent<HTMLElement>) => void;
  move: (id: string, offset: number) => void;
};

export const SortableRowsContext =
  createContext<TMaybeUndefined<TSortableRowsContext>>(undefined);

export const useSortableRows = (): TSortableRowsContext => {
  const value = useContext(SortableRowsContext);

  if (!value) {
    throw new Error('useSortableRows must be used within SortableRows');
  }

  return value;
};
