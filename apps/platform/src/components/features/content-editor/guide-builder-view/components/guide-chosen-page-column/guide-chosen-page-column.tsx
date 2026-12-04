'use client';

import {
  GuidePreviewStack,
  type TGuidePreviewColumn,
} from '@platform/components/features/content-editor/guide-builder-view/components/guide-preview-stack/guide-preview-stack';
import { useGuidePageLoad } from '@platform/components/features/content-editor/guide-builder-view/use-guide-page-load';
import { useToast } from '@platform/context/toast-provider';
import { useTranslations } from 'next-intl';

import { GuideChosenPageStack } from './components/guide-chosen-page-stack/guide-chosen-page-stack';

export const GuideChosenPageColumn = (column: TGuidePreviewColumn) => {
  const t = useTranslations('contentEditor.changedElsewhere');
  const toast = useToast();
  const { isLoading, page, isReloading, reload } = useGuidePageLoad(
    column.switches.tenantId,
    column.chosen.id,
    () => toast.error({ message: t('loadFailed') }),
  );

  if (isLoading) return null;

  return page ? (
    <GuideChosenPageStack
      key={page.loaded.revision}
      column={column}
      page={page}
      reload={{ isPending: isReloading, onClick: reload }}
    />
  ) : (
    <GuidePreviewStack
      {...column}
      chosenPage={undefined}
      savedAt={column.top.draft.draftSave.savedAt}
    />
  );
};
