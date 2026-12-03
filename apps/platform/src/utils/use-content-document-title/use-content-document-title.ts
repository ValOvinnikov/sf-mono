import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

export const useContentDocumentTitle = (
  document: TContentDocument,
  language: TLocaleIsoCode,
): string => {
  const tEditor = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');

  return (
    contentDocumentTitle(document, language) ??
    untitledContentTitle(tEditor, tModel, document._type)
  );
};
