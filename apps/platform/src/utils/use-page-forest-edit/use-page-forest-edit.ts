import { arrayMove } from '@dnd-kit/sortable';
import { useAnnounce } from '@platform/components/shared/live-region';
import type { TSortableRowsNesting } from '@platform/components/shared/sortable-rows';
import { movePageAction } from '@platform/server/content/move-page-action';
import { reorderSectionPagesAction } from '@platform/server/content/reorder-section-pages-action';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import {
  movePageUnder,
  reorderPageSiblings,
} from '@platform/utils/page-tree-edit/page-tree-edit';
import {
  canPlaceUnder,
  findPageRow,
  siblingRows,
} from '@platform/utils/page-tree-placement/page-tree-placement';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { usePageTreeChange } from './use-page-tree-change';

export type TPageSiblingEdit = {
  titleOf: (id: string) => string;
  nesting: TSortableRowsNesting;
  moveAmongSiblings: (
    parentId: TMaybeNull<string>,
    from: number,
    to: number,
  ) => void;
  settleSiblings: (
    parentId: TMaybeNull<string>,
    orderedIds: readonly string[],
  ) => void;
};

type TPageForestEditOptions = {
  rootId?: string;
  onMovedUnder?: (parentId: string) => void;
};

export const usePageForestEdit = (
  initialForest: TPageTreeRow[],
  tenantId: string,
  { rootId, onMovedUnder }: TPageForestEditOptions = {},
): TPageSiblingEdit & { forest: TPageTreeRow[] } => {
  const t = useTranslations('pageTree');
  const announce = useAnnounce();
  const rowTitle = usePageTreeTitle();
  const [forest, setForest] = useState(initialForest);
  const [loadedForest, setLoadedForest] = useState(initialForest);

  if (loadedForest !== initialForest) {
    setLoadedForest(initialForest);
    setForest(initialForest);
  }

  const change = usePageTreeChange(() => setForest(initialForest));
  const rowOf = (id: string) => findPageRow(forest, id);
  const titleOf = (id: string) => {
    const row = rowOf(id);
    return row ? rowTitle(row) : '';
  };

  const movePage = (id: string, parentId: TMaybeNull<string>) => {
    const row = rowOf(id);
    if (!row) return;

    setForest(movePageUnder(forest, id, parentId));
    if (parentId) onMovedUnder?.(parentId);
    announce(
      parentId
        ? t('movedUnder', { title: titleOf(id), parent: titleOf(parentId) })
        : t('movedToTopLevel', { title: titleOf(id) }),
    );
    change(() =>
      movePageAction(tenantId, {
        pageId: id,
        parentId,
        revision: row.revision,
      }),
    );
  };

  const parentOf = (id: string): TMaybeUndefined<string> =>
    rowOf(id)?.parentId ?? undefined;
  const grandparentOf = (id: string): TMaybeNull<string> => {
    const parentId = parentOf(id);
    return (parentId && parentOf(parentId)) ?? null;
  };

  const nesting: TSortableRowsNesting = {
    canNestUnder: (id, parentId) =>
      parentOf(id) !== parentId && canPlaceUnder(forest, id, parentId),
    canMoveOut: (id) => {
      const parentId = parentOf(id);
      return (
        Boolean(parentId) &&
        parentId !== rootId &&
        canPlaceUnder(forest, id, grandparentOf(id))
      );
    },
    onNestUnder: movePage,
    onMoveOut: (id) => movePage(id, grandparentOf(id)),
  };

  return {
    forest,
    titleOf,
    nesting,
    moveAmongSiblings: (parentId, from, to) => {
      const ids = siblingRows(forest, parentId).map(({ id }) => id);
      setForest(
        reorderPageSiblings(forest, parentId, arrayMove(ids, from, to)),
      );
    },
    settleSiblings: (parentId, orderedIds) => {
      const [first] = siblingRows(forest, parentId);
      if (!first) return;

      change(() =>
        reorderSectionPagesAction(tenantId, {
          parentId,
          language: first.language,
          pageIds: [...orderedIds],
        }),
      );
    },
  };
};
