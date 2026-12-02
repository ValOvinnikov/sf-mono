'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { useUntitledContentTitle } from '@platform/utils/use-untitled-content-title/use-untitled-content-title';

export const DocumentTitle = () => {
  const { document, language } = useContentDocumentForm();
  const untitled = useUntitledContentTitle();

  return contentDocumentTitle(document, language) ?? untitled(document._type);
};
