import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TGuideSidebarChoice = {
  chosenId: string;
  onChoose: (id: string) => void;
};

export const GuideSidebarChoiceContext =
  createContext<TMaybeUndefined<TGuideSidebarChoice>>(undefined);

export const useGuideSidebarChoice = (): TGuideSidebarChoice => {
  const value = useContext(GuideSidebarChoiceContext);

  if (!value) {
    throw new Error('useGuideSidebarChoice must be used within GuideSidebar');
  }

  return value;
};
