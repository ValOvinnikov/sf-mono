import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TPageSiblingEdit } from '@platform/utils/use-page-forest-edit/use-page-forest-edit';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TGuideSidebarChoice = {
  chosenId: string;
  onChoose: (id: string) => void;
};

export type TGuideSidebarContext = TPageSiblingEdit &
  TGuideSidebarChoice & {
    canEdit: boolean;
    chapters: readonly TPageTreeRow[];
    moveToChapter: (id: string, chapterId: string) => void;
    claimMovedFocus: (id: string) => boolean;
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
