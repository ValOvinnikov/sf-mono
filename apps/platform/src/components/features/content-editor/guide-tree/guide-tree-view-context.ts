import type { TGuideTreeAddPlace } from '@platform/constants/guide';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TGuideTreeFolding = {
  isChapterOpen: (id: string) => boolean;
  setChapterOpen: (id: string, isOpen: boolean) => void;
};

export type TGuideTreeView = {
  chosenId: string;
  onChoose?: (id: string) => void;
  addPlace: TGuideTreeAddPlace;
  isCompact?: boolean;
  isReadOnly?: boolean;
  folding?: TGuideTreeFolding;
};

export const GuideTreeViewContext =
  createContext<TMaybeUndefined<TGuideTreeView>>(undefined);

export const useGuideTreeView = (): TGuideTreeView => {
  const value = useContext(GuideTreeViewContext);

  if (!value) {
    throw new Error('useGuideTreeView must be used within GuideTree');
  }

  return value;
};
