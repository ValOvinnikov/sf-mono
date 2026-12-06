import { HTML_TAG } from '@platform/constants/html-tag';
import { PAGE_TREE_PAGE_SIZE } from '@platform/constants/page-tree';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TMaybeNull } from '@shinefold/config/types';
import { isNull } from '@shinefold/utils/primitives';
import { useEffect, useRef, useState } from 'react';

export const useSubPageBatch = (rows: readonly TPageTreeRow[]) => {
  const [shownCount, setShownCount] = useState(PAGE_TREE_PAGE_SIZE);
  const listRef = useRef<HTMLUListElement>(null);
  const focusIndexRef = useRef<TMaybeNull<number>>(null);

  useEffect(() => {
    const index = focusIndexRef.current;
    if (isNull(index)) return;
    focusIndexRef.current = null;
    listRef.current?.children
      .item(index)
      ?.querySelector<HTMLElement>(HTML_TAG.ANCHOR)
      ?.focus();
  }, [shownCount]);

  return {
    listRef,
    shownRows: rows.slice(0, shownCount),
    hiddenRows: rows.slice(shownCount),
    showMore: () => {
      focusIndexRef.current = shownCount;
      setShownCount(shownCount + PAGE_TREE_PAGE_SIZE);
    },
  };
};
