import { arrayMove } from '@dnd-kit/sortable';
import { usePageTreeTitle } from '@platform/components/features/content-editor/page-tree-view/use-page-tree-title';
import { useAnnounce } from '@platform/components/shared/live-region';
import { createSubPageAction } from '@platform/server/content/create-sub-page-action';
import { movePageAction } from '@platform/server/content/move-page-action';
import { reorderSectionPagesAction } from '@platform/server/content/reorder-section-pages-action';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import {
  movePageUnder,
  reorderPageSiblings,
} from '@platform/utils/page-tree-edit/page-tree-edit';
import {
  canAddSubPage,
  canPlaceUnder,
  findPageRow,
  siblingRows,
} from '@platform/utils/page-tree-placement/page-tree-placement';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import type { TMaybeNull } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import type { TAddedPagesContext } from './added-pages-context';
import { usePageTreeChange } from './use-page-tree-change';

export const useAddedPages = (
  initialForest: TPageTreeRow[],
  target: TPageTreeTarget,
): TAddedPagesContext => {
  const t = useTranslations('pageTree');
  const announce = useAnnounce();
  const rowTitle = usePageTreeTitle();
  const { tenantId, listPath } = target;
  const [forest, setForest] = useState(initialForest);
  const [loadedForest, setLoadedForest] = useState(initialForest);
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());
  const newPage = useNewContentDocument(listPath);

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
  const setIsOpen = (id: string, isOpen: boolean) =>
    setOpenIds((current) => {
      const next = new Set(current);
      if (isOpen) next.add(id);
      else next.delete(id);
      return next;
    });

  const movePage = (id: string, parentId: TMaybeNull<string>) => {
    const row = rowOf(id);
    if (!row) return;

    setForest(movePageUnder(forest, id, parentId));
    if (parentId) setIsOpen(parentId, true);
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

  const grandparentOf = (id: string): TMaybeNull<string> => {
    const parentId = rowOf(id)?.parentId;
    return (parentId && rowOf(parentId)?.parentId) ?? null;
  };

  return {
    target,
    forest,
    titleOf,
    nesting: {
      canNestUnder: (id, parentId) =>
        rowOf(id)?.parentId !== parentId && canPlaceUnder(forest, id, parentId),
      canMoveOut: (id) =>
        Boolean(rowOf(id)?.parentId) &&
        canPlaceUnder(forest, id, grandparentOf(id)),
      onNestUnder: movePage,
      onMoveOut: (id) => movePage(id, grandparentOf(id)),
    },
    canAddSubPage: (id) => canAddSubPage(forest, id),
    isOpen: (id) => openIds.has(id),
    setIsOpen,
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
    addSubPage: (parentId) =>
      newPage.open(
        () => createSubPageAction(tenantId, parentId),
        'createFailed',
      ),
    isAdding: newPage.isPending,
  };
};
