import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TPagesPanelContext = {
  openId: string;
  isFinding: boolean;
  isChapterOpen: (id: string) => boolean;
  setChapterOpen: (id: string, isOpen: boolean) => void;
};

export const PagesPanelContext =
  createContext<TMaybeUndefined<TPagesPanelContext>>(undefined);

export const usePagesPanelContext = (): TPagesPanelContext => {
  const value = useContext(PagesPanelContext);

  if (!value) {
    throw new Error('usePagesPanelContext must be used within PagesPanel');
  }

  return value;
};
