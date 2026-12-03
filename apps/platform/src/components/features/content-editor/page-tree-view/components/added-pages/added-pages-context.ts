import type { TSortableRowsNesting } from '@platform/components/shared/sortable-rows';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TAddedPagesContext = {
  target: TPageTreeTarget;
  forest: readonly TPageTreeRow[];
  titleOf: (id: string) => string;
  nesting: TSortableRowsNesting;
  canAddSubPage: (id: string) => boolean;
  isOpen: (id: string) => boolean;
  setIsOpen: (id: string, isOpen: boolean) => void;
  moveAmongSiblings: (
    parentId: TMaybeNull<string>,
    from: number,
    to: number,
  ) => void;
  settleSiblings: (
    parentId: TMaybeNull<string>,
    orderedIds: readonly string[],
  ) => void;
  addSubPage: (parentId: string) => void;
  isAdding: boolean;
};

export const AddedPagesContext =
  createContext<TMaybeUndefined<TAddedPagesContext>>(undefined);

export const useAddedPagesContext = (): TAddedPagesContext => {
  const value = useContext(AddedPagesContext);

  if (!value) {
    throw new Error('useAddedPagesContext must be used within AddedPages');
  }

  return value;
};
