import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TPageSiblingEdit } from '@platform/utils/use-page-forest-edit/use-page-forest-edit';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TGuideTreeContext = TPageSiblingEdit & {
  canEdit: boolean;
  chapters: readonly TPageTreeRow[];
  moveToChapter: (id: string, chapterId: string) => void;
  claimMovedFocus: (id: string) => boolean;
  addPages: (parentId: string, titles: readonly string[]) => void;
  isAdding: boolean;
};

export const GuideTreeContext =
  createContext<TMaybeUndefined<TGuideTreeContext>>(undefined);

export const useGuideTreeContext = (): TGuideTreeContext => {
  const value = useContext(GuideTreeContext);

  if (!value) {
    throw new Error('useGuideTreeContext must be used within GuideTreeContext');
  }

  return value;
};
