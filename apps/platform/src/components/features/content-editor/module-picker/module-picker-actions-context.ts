import type { TCreateModule } from '@platform/server/content/create-module-action';
import type { TListLibraryModules } from '@platform/server/content/list-library-modules-action';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TModulePickerActions = {
  createModule: TCreateModule;
  listLibraryModules?: TListLibraryModules;
};

export const ModulePickerActionsContext =
  createContext<TMaybeUndefined<TModulePickerActions>>(undefined);

export const useModulePickerActions = (): TModulePickerActions => {
  const actions = useContext(ModulePickerActionsContext);

  if (!actions) {
    throw new Error(
      'useModulePickerActions must be used within ModulePickerActionsContext',
    );
  }

  return actions;
};
