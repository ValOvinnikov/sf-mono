'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import type { TContentDocument } from '@shinefold/config/types';
import { useEffect } from 'react';

export const DocumentProbe = ({
  onDocument,
}: {
  onDocument: (document: TContentDocument) => void;
}) => {
  const { document } = useContentDocumentForm();

  useEffect(() => {
    onDocument(document);
  }, [document, onDocument]);

  return null;
};
