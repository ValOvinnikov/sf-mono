'use client';

import { GuidePreviewStack } from '@platform/components/features/content-editor/guide-builder-view/components/guide-preview-stack/guide-preview-stack';
import { GuideReadersCard } from '@platform/components/features/content-editor/guide-builder-view/components/guide-readers-card/guide-readers-card';
import { useGuidePageLoad } from '@platform/components/features/content-editor/guide-builder-view/use-guide-page-load';
import type {
  TGuideDraftPage,
  TGuideSwitches,
} from '@platform/components/features/content-editor/guide-builder-view/use-guide-switches';
import { useToast } from '@platform/context/toast-provider';
import { latestDate } from '@platform/utils/latest-date/latest-date';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TColorMode } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { GuideChosenPageReaders } from './components/guide-chosen-page-readers/guide-chosen-page-readers';

export type TGuideChosenPageColumnProps = {
  switches: TGuideSwitches;
  top: TGuideDraftPage;
  chosen: TPageTreeRow;
  siteColorMode: TColorMode;
};

export const GuideChosenPageColumn = (column: TGuideChosenPageColumnProps) => {
  const { switches, top, chosen, siteColorMode } = column;
  const t = useTranslations('contentEditor.changedElsewhere');
  const toast = useToast();
  const [chosenSavedAt, setChosenSavedAt] = useState<Date>();
  const { page, isReloading, reload } = useGuidePageLoad(
    switches.tenantId,
    chosen.id,
    () => toast.error({ message: t('loadFailed') }),
  );

  return (
    <GuidePreviewStack
      tenantId={switches.tenantId}
      chosen={chosen}
      siteColorMode={siteColorMode}
      savedAt={latestDate([top.draft.draftSave.savedAt, chosenSavedAt])}
    >
      {page ? (
        <GuideChosenPageReaders
          key={page.loaded.revision}
          column={column}
          page={page}
          reload={{ isPending: isReloading, onClick: reload }}
          onSaved={() => setChosenSavedAt(new Date())}
        />
      ) : (
        <GuideReadersCard
          switches={switches}
          top={top}
          chosen={chosen}
          chosenPage={undefined}
        />
      )}
    </GuidePreviewStack>
  );
};
