'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useEffect } from 'react';

import { useMenuLinks } from '../../menu-links-context';

export const MenuLinkReporter = () => {
  const {
    document,
    references: { documents },
  } = useContentDocumentForm();
  const { report } = useMenuLinks();

  useEffect(() => {
    report(document, documents);
  }, [report, document, documents]);

  return null;
};
