'use client';

import { useDocumentCrumb } from '@platform/components/features/content-editor/content-document-form';

export const DocumentTitle = ({ listHref }: { listHref: string }) =>
  useDocumentCrumb(listHref);
