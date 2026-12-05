import type { TListLibraryModulesResult } from '@platform/server/content/list-library-modules-action';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect, useState } from 'react';

import { useModulePickerActions } from './module-picker-actions-context';

type TLibraryScope = {
  types: readonly string[];
  excludedIds: ReadonlySet<string>;
};

export const useLibraryModules = (
  isOpen: boolean,
  { types, excludedIds }: TLibraryScope,
) => {
  const { listLibraryModules } = useModulePickerActions();
  const [result, setResult] =
    useState<TMaybeUndefined<TListLibraryModulesResult>>();

  useEffect(() => {
    if (!isOpen || result || !listLibraryModules) return;

    let isCurrent = true;
    void listLibraryModules(types)
      .catch((): TListLibraryModulesResult => ({ isLoaded: false }))
      .then((loaded) => {
        if (isCurrent) setResult(loaded);
      });

    return () => {
      isCurrent = false;
    };
  }, [isOpen, result, listLibraryModules, types]);

  return {
    modules: result?.isLoaded
      ? result.modules.filter(({ id }) => !excludedIds.has(id))
      : undefined,
    hasFailed: result?.isLoaded === false,
    retry: () => setResult(undefined),
  };
};

export type TLibraryModules = ReturnType<typeof useLibraryModules>;
