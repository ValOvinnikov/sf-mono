import { useRouter } from '@platform/i18n/navigation';
import { createSubPageAction } from '@platform/server/content/create-sub-page-action';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';
import { useNewContentFailureToast } from '@platform/utils/use-new-content-document/use-new-content-document';
import { usePageForestEdit } from '@platform/utils/use-page-forest-edit/use-page-forest-edit';
import { isOutcomeSuccess } from '@shinefold/config';
import { useMemo, useTransition } from 'react';

import type { TGuideSidebarContext } from './guide-sidebar-context';

type TGuideSidebarChoice = Pick<TGuideSidebarContext, 'chosenId' | 'onChoose'>;

export const useGuideSidebar = (
  guide: TPageTreeRow,
  { tenantId, isArchived }: TPageTreeTarget,
  choice: TGuideSidebarChoice,
) => {
  const router = useRouter();
  const showFailure = useNewContentFailureToast();
  const [isAdding, startAdding] = useTransition();
  // A fresh array each render would reset the edited forest on every render.
  const loadedForest = useMemo(() => [guide], [guide]);
  const { forest, ...edit } = usePageForestEdit(loadedForest, tenantId, {
    rootId: guide.id,
  });

  const addPages = (parentId: string, titles: readonly string[]) =>
    startAdding(async () => {
      const result = await createSubPageAction(tenantId, parentId, titles);
      if (!isOutcomeSuccess(result)) showFailure(result, 'createFailed');

      router.refresh();
    });

  const context: TGuideSidebarContext = {
    ...choice,
    ...edit,
    canEdit: !isArchived,
    addPages,
    isAdding,
  };

  return { root: forest[0] ?? guide, context };
};
