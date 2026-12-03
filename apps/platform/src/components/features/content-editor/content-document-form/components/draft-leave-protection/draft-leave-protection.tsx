'use client';

import { useDraftLeaveProtection } from '@platform/components/features/content-editor/content-document-form/use-draft-leave-protection';

export const DraftLeaveProtection = (
  protection: Parameters<typeof useDraftLeaveProtection>[0],
) => {
  useDraftLeaveProtection(protection);

  return null;
};
