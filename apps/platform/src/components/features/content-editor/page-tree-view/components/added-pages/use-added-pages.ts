import { createSubPageAction } from '@platform/server/content/create-sub-page-action';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import { canAddSubPage } from '@platform/utils/page-tree-placement/page-tree-placement';
import { useNewContentDocument } from '@platform/utils/use-new-content-document/use-new-content-document';
import { usePageForestEdit } from '@platform/utils/use-page-forest-edit/use-page-forest-edit';
import { useState } from 'react';

import type { TAddedPagesContext } from './added-pages-context';

export const useAddedPages = (
  initialForest: TPageTreeRow[],
  target: TPageTreeTarget,
  hasLanguages: boolean,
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
    hasLanguages,
    canAddSubPage: (id) => canAddSubPage(edit.forest, id),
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
