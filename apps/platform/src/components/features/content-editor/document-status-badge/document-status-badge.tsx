'use client';

import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';
import { useDocumentStatusNow } from '@platform/components/features/content-editor/publish-date';

export const DocumentStatusBadge = () => {
  const { status, publishedAt } = useDocumentStatusNow();

  return <ContentStatusBadge status={status} publishedAt={publishedAt} />;
};
