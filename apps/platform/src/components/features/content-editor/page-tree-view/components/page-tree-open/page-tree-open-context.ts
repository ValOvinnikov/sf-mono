import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TPageTreeOpen = {
  isOpen: (id: string) => boolean;
  setIsOpen: (id: string, isOpen: boolean) => void;
};

export const PageTreeOpenContext =
  createContext<TMaybeUndefined<TPageTreeOpen>>(undefined);

export const usePageTreeOpenContext = (): TPageTreeOpen => {
  const value = useContext(PageTreeOpenContext);

  if (!value) {
    throw new Error(
      'usePageTreeOpenContext must be used within PageTreeBrowser',
    );
  }

  return value;
};
