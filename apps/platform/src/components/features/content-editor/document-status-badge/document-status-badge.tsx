'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { ContentStatusBadge } from '@platform/components/features/content-editor/content-status-badge';

export const DocumentStatusBadge = () => {
  const { status, publishedAt } = useContentDocumentForm();

  return <ContentStatusBadge status={status} publishedAt={publishedAt} />;
};
