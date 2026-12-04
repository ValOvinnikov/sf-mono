'use client';

import { GuideDraftConflict } from '@platform/components/features/content-editor/guide-builder-view/components/guide-draft-conflict/guide-draft-conflict';
import { GuideFullWidthRow } from '@platform/components/features/content-editor/guide-builder-view/components/guide-readers-card/components/guide-full-width-row/guide-full-width-row';
import { useGuidePageDraft } from '@platform/components/features/content-editor/guide-builder-view/use-guide-page-draft';
import type { TGuideSwitches } from '@platform/components/features/content-editor/guide-builder-view/use-guide-switches';
import type { TGuidePage } from '@platform/server/content-editor/load-guide-page';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect } from 'react';

export type TGuideChosenPageDraftProps = {
  switches: TGuideSwitches;
  page: TGuidePage;
  title: string;
  onSaved: (savedAt: TMaybeUndefined<Date>) => void;
  reload: { isPending: boolean; onClick: () => void };
};

export const GuideChosenPageDraft = ({
  switches,
  page: { loaded, defaultLanguagePage },
  title,
  onSaved,
  reload,
}: TGuideChosenPageDraftProps) => {
  const draft = useGuidePageDraft(
    switches.tenantId,
    loaded,
    !switches.isReadOnly && !defaultLanguagePage,
  );
  const { savedAt } = draft.draftSave;

  useEffect(() => {
    onSaved(savedAt);
  }, [onSaved, savedAt]);

  return (
    <>
      <GuideFullWidthRow
        switches={switches}
        page={{ draft, defaultLanguagePage }}
        title={title}
      />
      <GuideDraftConflict
        draft={draft}
        isLoading={reload.isPending}
        onLoadTheirs={reload.onClick}
      />
    </>
  );
};
