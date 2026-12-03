import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';

export const useContentDocumentTitle = (
  document: TContentDocument,
  language: TLocaleIsoCode,
): string => {
  const t = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');

  return (
    contentDocumentTitle(document, language) ??
    t('untitled', { type: tModel(contentModelCopy.typeTitle(document._type)) })
  );
};
