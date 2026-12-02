'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { useTranslations } from 'next-intl';

export const DocumentTitle = () => {
  const { document, language } = useContentDocumentForm();
  const t = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');

  return (
    contentDocumentTitle(document, language) ??
    t('untitled', { type: tModel(contentModelCopy.typeTitle(document._type)) })
  );
};
