'use client';

import type { TChangedElsewhereChoiceButton } from '@platform/components/features/content-editor/changed-elsewhere-alert';
import { GuideDraftConflict } from '@platform/components/features/content-editor/guide-builder-view/components/guide-draft-conflict/guide-draft-conflict';
import {
  GuidePreviewStack,
  type TGuidePreviewColumn,
} from '@platform/components/features/content-editor/guide-builder-view/components/guide-preview-stack/guide-preview-stack';
import { useGuidePageDraft } from '@platform/components/features/content-editor/guide-builder-view/use-guide-page-draft';
import type { TGuidePage } from '@platform/server/content-editor/load-guide-page';
import { latestDate } from '@platform/utils/latest-date/latest-date';

export type TGuideChosenPageStackProps = {
  column: TGuidePreviewColumn;
  page: TGuidePage;
  reload: TChangedElsewhereChoiceButton;
};

export const GuideChosenPageStack = ({
  column,
  page: { loaded, defaultLanguagePage },
  reload,
}: TGuideChosenPageStackProps) => {
  const { switches, top } = column;
  const draft = useGuidePageDraft(
    switches.tenantId,
    loaded,
    !switches.isReadOnly && !defaultLanguagePage,
  );

  return (
    <>
      <GuidePreviewStack
        {...column}
        chosenPage={{ draft, defaultLanguagePage }}
        savedAt={latestDate([
          top.draft.draftSave.savedAt,
          draft.draftSave.savedAt,
        ])}
      />
      <GuideDraftConflict
        draft={draft}
        isLoading={reload.isPending}
        onLoadTheirs={reload.onClick}
      />
    </>
  );
};
