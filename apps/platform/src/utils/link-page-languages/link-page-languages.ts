import type { TContentLanguages } from '@platform/utils/content-language-param/content-language-param';
import {
  INTERNAL_REFERENCE_FIELD,
  LINK_DOCUMENT_TYPE,
  LINK_TYPE_FIELD,
} from '@platform/utils/link-document-type/link-document-type';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';
import { readReferenceId } from '@platform/utils/reference-value/reference-value';
import {
  LINK_TYPE,
  POST_PAGE_TYPE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import {
  hasArrayGotMultipleItems,
  hasLength,
} from '@shinefold/utils/primitives';

export type TPageLanguage = {
  language: TLocaleIsoCode;
  isPublished: boolean;
};

export type TPageLanguages = {
  pageId: string;
  languages: readonly TPageLanguage[];
};

export type TPageLanguageNote = {
  language: TLocaleIsoCode;
  isUnpublished: boolean;
};

export const linkNotedPageId = (
  document: TContentDocument,
  documents: TReferencedDocuments,
  offered: TContentLanguages['offered'],
): TMaybeUndefined<string> => {
  if (
    document._type !== LINK_DOCUMENT_TYPE ||
    document[LINK_TYPE_FIELD] !== LINK_TYPE.INTERNAL ||
    !hasArrayGotMultipleItems(offered)
  ) {
    return undefined;
  }

  const pageId = readReferenceId(document[INTERNAL_REFERENCE_FIELD]);
  const page = pageId ? documents[pageId] : undefined;

  return page && page.type !== POST_PAGE_TYPE ? page.id : undefined;
};

export const pageLanguageNotes = (
  versions: readonly TPageLanguage[],
  { defaultLanguage, offered }: Omit<TContentLanguages, 'live'>,
): TPageLanguageNote[] =>
  offered.flatMap((language) => {
    const own = versions.filter((version) => version.language === language);

    return language === defaultLanguage ||
      own.some(({ isPublished }) => isPublished)
      ? []
      : [{ language, isUnpublished: hasLength(own) }];
  });
