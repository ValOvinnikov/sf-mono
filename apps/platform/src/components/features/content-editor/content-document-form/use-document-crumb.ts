import { useSupplyDocumentCrumb } from '@platform/context/document-crumb-provider';
import { useContentDocumentTitle } from '@platform/utils/use-content-document-title/use-content-document-title';

import { useContentDocumentForm } from './content-document-form-context';

export const useDocumentCrumb = (listHref: string): string => {
  const { document, language } = useContentDocumentForm();
  const title = useContentDocumentTitle(document, language);

  useSupplyDocumentCrumb({
    documentId: document._id,
    title,
    listHref,
  });

  return title;
};
