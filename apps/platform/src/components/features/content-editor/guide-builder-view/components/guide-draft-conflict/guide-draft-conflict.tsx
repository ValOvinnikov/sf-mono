'use client';

import { ChangedElsewhereAlert } from '@platform/components/features/content-editor/changed-elsewhere-dialog';
import type { TGuidePageDraft } from '@platform/components/features/content-editor/guide-builder-view/use-guide-page-draft';

export type TGuideDraftConflictProps = {
  draft: TGuidePageDraft;
  isLoading: boolean;
  onLoadTheirs: () => void;
};

export const GuideDraftConflict = ({
  draft: { document, draftSave },
  isLoading,
  onLoadTheirs,
}: TGuideDraftConflictProps) => (
  <ChangedElsewhereAlert
    typeName={document._type}
    lastSave={draftSave.changedElsewhere}
    loadTheirs={{ isPending: isLoading, onClick: onLoadTheirs }}
  />
);
