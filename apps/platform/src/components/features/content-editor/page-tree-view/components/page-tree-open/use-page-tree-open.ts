import { PAGE_TREE_OPEN_STORAGE_PREFIX } from '@platform/constants/page-tree';
import { useStoredValue } from '@platform/utils/use-stored-value/use-stored-value';
import type { TMaybeNull } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { useMemo } from 'react';

import type { TPageTreeOpen } from './page-tree-open-context';

const toOpenIds = (stored: TMaybeNull<string>): ReadonlySet<string> => {
  try {
    const parsed: unknown = JSON.parse(stored ?? '[]');
    return new Set(Array.isArray(parsed) ? parsed.filter(isString) : []);
  } catch {
    return new Set();
  }
};

export const usePageTreeOpen = (tenantId: string): TPageTreeOpen => {
  const [stored, store] = useStoredValue(
    `${PAGE_TREE_OPEN_STORAGE_PREFIX}:${tenantId}`,
  );
  const openIds = useMemo(() => toOpenIds(stored), [stored]);

  return {
    isOpen: (id) => openIds.has(id),
    setIsOpen: (id, isOpen) => {
      const next = new Set(openIds);
      if (isOpen) next.add(id);
      else next.delete(id);
      store(JSON.stringify([...next]));
    },
  };
};
