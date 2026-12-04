import type { TPageSiblingEdit } from '@platform/utils/use-page-forest-edit/use-page-forest-edit';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TGuideSidebarContext = TPageSiblingEdit & {
  canEdit: boolean;
  chosenId: string;
  onChoose: (id: string) => void;
  addPages: (parentId: string, titles: readonly string[]) => void;
  isAdding: boolean;
};

export const GuideSidebarContext =
  createContext<TMaybeUndefined<TGuideSidebarContext>>(undefined);

export const useGuideSidebarContext = (): TGuideSidebarContext => {
  const value = useContext(GuideSidebarContext);

  if (!value) {
    throw new Error('useGuideSidebarContext must be used within GuideSidebar');
  }

  return value;
};
