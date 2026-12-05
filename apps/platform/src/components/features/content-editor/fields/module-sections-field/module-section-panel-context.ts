import type { TContentPath } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext } from 'react';

export type TModuleSectionPanel = {
  openKey: TMaybeUndefined<string>;
  open: (key: TMaybeUndefined<string>, revealPath?: TContentPath) => void;
};

export const ModuleSectionPanelContext =
  createContext<TMaybeUndefined<TModuleSectionPanel>>(undefined);
