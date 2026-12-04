import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import type { TPageSiblingEdit } from '@platform/utils/use-page-forest-edit/use-page-forest-edit';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TAddedPagesContext = TPageSiblingEdit & {
  target: TPageTreeTarget;
  hasLanguages: boolean;
  forest: readonly TPageTreeRow[];
  canAddSubPage: (id: string) => boolean;
  isOpen: (id: string) => boolean;
  setIsOpen: (id: string, isOpen: boolean) => void;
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
