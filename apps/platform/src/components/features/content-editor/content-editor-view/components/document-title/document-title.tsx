'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { useSupplyDocumentCrumb } from '@platform/context/document-crumb-provider';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';

export type TDocumentTitleProps = {
  listHref: string;
};

export const DocumentTitle = ({ listHref }: TDocumentTitleProps) => {
  const { document, language } = useContentDocumentForm();
  const title = useContentDocumentTitle(document, language);

  useSupplyDocumentCrumb({ documentId: document._id, title, listHref });

  return title;
};
