'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';

export type TDocumentStatusBadgeProps = {
  loadedStatus: TContentDocumentStatus;
};

export const DocumentStatusBadge = ({
  loadedStatus,
}: TDocumentStatusBadgeProps) => {
  const {
    draftSave: { savedAt },
  } = useContentDocumentForm();
  const status =
    savedAt && loadedStatus === CONTENT_DOCUMENT_STATUS.PUBLISHED
      ? CONTENT_DOCUMENT_STATUS.CHANGED
      : loadedStatus;

  return <ContentStatusBadge status={status} />;
};
