'use client';

import { useDocumentCrumb } from '@platform/components/features/content-editor/content-document-form';

export type TDocumentTitleProps = {
  listHref: string;
};

export const DocumentTitle = ({ listHref }: TDocumentTitleProps) =>
  useDocumentCrumb(listHref);
