import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { useContentLanguage } from '@platform/context/content-language-provider';
import { contentDocumentTitle } from '@platform/utils/content-document-title/content-document-title';
import { contentSectionName } from '@platform/utils/content-section-copy/content-section-copy';
import { untitledContentTitle } from '@platform/utils/untitled-content-title/untitled-content-title';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { isOneOf } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

const NAMED_BY_SECTION = [
  CONTENT_SECTION.SITE_DETAILS,
  CONTENT_SECTION.FOOTER,
] as const;

const NAVIGATION_TYPES =
  CONTENT_SECTION_EDITORS[CONTENT_SECTION.NAVIGATION].types;

export const useContentDocumentTitle = (
  document: TContentDocument,
  language: TLocaleIsoCode,
): string => {
  const tEditor = useTranslations('contentEditor');
  const tModel = useTranslations('contentModel');
  const defaultLanguage = useContentLanguage()?.defaultLanguage;

  const namingSection = NAMED_BY_SECTION.find((section) =>
    isOneOf(CONTENT_SECTION_EDITORS[section].types, document._type),
  );
  if (namingSection) return contentSectionName(tEditor, namingSection);

  if (isOneOf(NAVIGATION_TYPES, document._type)) {
    return tEditor('navigation.title');
  }

  return (
    contentDocumentTitle(document, language) ??
    (defaultLanguage && contentDocumentTitle(document, defaultLanguage)) ??
    untitledContentTitle(tEditor, tModel, document._type)
  );
};
