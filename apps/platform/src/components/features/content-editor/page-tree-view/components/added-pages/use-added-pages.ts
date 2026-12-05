import { createSubPageAction } from '@platform/server/content/create-sub-page-action';
import type {
  TPageTreeRow,
  TPageTreeViewTarget,
} from '@platform/utils/page-tree/page-tree';
import {
  canAddSubPage,
  findPageRow,
} from '@platform/utils/page-tree-placement/page-tree-placement';
import { isUntranslatedPage } from '@platform/utils/untranslated-page-tree/untranslated-page-tree';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import { usePageForestEdit } from '@platform/utils/use-page-forest-edit/use-page-forest-edit';
import { useState } from 'react';
import { isDefined } from 'remeda';

import type { TAddedPagesContext } from './added-pages-context';

export const useAddedPages = (
  initialForest: TPageTreeRow[],
  target: TPageTreeViewTarget,
): TAddedPagesContext => {
  const { tenantId, listPath } = target;
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());
  const newPage = useNewContentDocument(listPath);
  const setIsOpen = (id: string, isOpen: boolean) =>
    setOpenIds((current) => {
      const next = new Set(current);
      if (isOpen) next.add(id);
      else next.delete(id);
      return next;
    });
  const edit = usePageForestEdit(initialForest, tenantId, {
    onMovedUnder: (parentId) => setIsOpen(parentId, true),
  });

  return {
    ...edit,
    target,
    canAddSubPage: (id) => {
      const row = findPageRow(edit.forest, id);
      return (
        isDefined(row) &&
        !isUntranslatedPage(row) &&
        canAddSubPage(edit.forest, id)
      );
    },
    isOpen: (id) => openIds.has(id),
    setIsOpen,
    addSubPage: (parentId) =>
      newPage.open(
        () => createSubPageAction(tenantId, parentId),
        'createFailed',
      ),
    isAdding: newPage.isPending,
  };
};
