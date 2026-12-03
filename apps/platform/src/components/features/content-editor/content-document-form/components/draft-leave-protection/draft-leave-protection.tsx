'use client';

import type { TGroupedDraftSave } from '@platform/components/features/content-editor/content-document-form/draft-save-group';
import { useDraftLeaveProtection } from '@platform/components/features/content-editor/content-document-form/use-draft-leave-protection';

type TDraftLeaveProtectionProps = {
  save: TGroupedDraftSave;
  pageTitle: string;
};

export const DraftLeaveProtection = ({
  save,
  pageTitle,
}: TDraftLeaveProtectionProps) => {
  useDraftLeaveProtection({ save, pageTitle });

  return null;
};
