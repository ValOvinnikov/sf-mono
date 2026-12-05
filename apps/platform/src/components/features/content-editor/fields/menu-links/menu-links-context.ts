import type { TMenuLinks } from '@platform/utils/menu-items/menu-link-row';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TMenuLinksActions = TMenuLinks & {
  report: (link: TContentDocument, pages: TReferencedDocuments) => void;
  createLink: () => Promise<TMaybeUndefined<string>>;
};

export const MenuLinksContext =
  createContext<TMaybeUndefined<TMenuLinksActions>>(undefined);

export const useMenuLinks = (): TMenuLinksActions => {
  const actions = useContext(MenuLinksContext);

  if (!actions) {
    throw new Error('useMenuLinks must be used within MenuLinksContext');
  }

  return actions;
};
