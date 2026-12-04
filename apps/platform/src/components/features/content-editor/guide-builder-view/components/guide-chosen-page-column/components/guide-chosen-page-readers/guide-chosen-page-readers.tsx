'use client';

import type { TChangedElsewhereChoiceButton } from '@platform/components/features/content-editor/changed-elsewhere-alert';
import type { TGuideChosenPageColumnProps } from '@platform/components/features/content-editor/guide-builder-view/components/guide-chosen-page-column/guide-chosen-page-column';
import { GuideDraftConflict } from '@platform/components/features/content-editor/guide-builder-view/components/guide-draft-conflict/guide-draft-conflict';
import { GuideReadersCard } from '@platform/components/features/content-editor/guide-builder-view/components/guide-readers-card/guide-readers-card';
import { useGuidePageDraft } from '@platform/components/features/content-editor/guide-builder-view/use-guide-page-draft';
import type { TGuidePage } from '@platform/server/content-editor/load-guide-page';

export type TGuideChosenPageReadersProps = {
  column: TGuideChosenPageColumnProps;
  page: TGuidePage;
  reload: TChangedElsewhereChoiceButton;
  onSaved: () => void;
};

export const GuideChosenPageReaders = ({
  column: { switches, top, chosen },
  page: { loaded, defaultLanguagePage },
  reload,
  onSaved,
}: TGuideChosenPageReadersProps) => {
  const draft = useGuidePageDraft(
    switches.tenantId,
    loaded,
    !switches.isReadOnly && !defaultLanguagePage,
    onSaved,
  );

  return (
    <>
      <GuideReadersCard
        switches={switches}
        top={top}
        chosen={chosen}
        chosenPage={{ draft, defaultLanguagePage }}
      />
      <GuideDraftConflict
        draft={draft}
        isLoading={reload.isPending}
        onLoadTheirs={reload.onClick}
      />
    </>
  );
};
