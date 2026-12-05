import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { isOneOf } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

const SITE_DETAILS_TYPES =
  CONTENT_SECTION_EDITORS[CONTENT_SECTION.SITE_DETAILS].types;

const NAVIGATION_TYPES =
  CONTENT_SECTION_EDITORS[CONTENT_SECTION.NAVIGATION].types;

export const useContentDocumentTitle = (
  document: TContentDocument,
  language: TLocaleIsoCode,
): string => {
  const tEditor = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');

  if (isOneOf(SITE_DETAILS_TYPES, document._type)) {
    return contentSectionName(tEditor, CONTENT_SECTION.SITE_DETAILS);
  }

  if (isOneOf(NAVIGATION_TYPES, document._type)) {
    return tEditor('navigation.title');
  }

  return (
    contentDocumentTitle(document, language) ??
    untitledContentTitle(tEditor, tModel, document._type)
  );
};
