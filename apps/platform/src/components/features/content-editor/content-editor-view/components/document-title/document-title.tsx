'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';

export const DocumentTitle = () => {
  const { document, language } = useContentDocumentForm();

  return useContentDocumentTitle(document, language);
};
