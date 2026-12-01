import {
  isLocaleIsoCode,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { isPlainObject, isString } from '@shinefold/utils/primitives';
import {
  collectReferenceIds,
  toPublishedId,
} from '@shinefold/utils/sanity-document-id';

import { getCurrentDocument, listDocumentsOfType } from './current-documents';
import { readReferenceId } from './document-fields';

async function findDefaultLanguagePageId(
  tenantId: string,
  pageId: string,
  defaultLanguage: TLocaleIsoCode,
): Promise<TMaybeUndefined<string>> {
  const groups = await listDocumentsOfType(tenantId, 'translation.metadata');
  const group = groups.find((candidate) =>
    collectReferenceIds(candidate).includes(pageId),
  );
  const translations = Array.isArray(group?.translations)
    ? group.translations
    : [];
  const entry = translations.find(
    (translation) =>
      isPlainObject(translation) && translation['language'] === defaultLanguage,
  );

  return isPlainObject(entry) ? readReferenceId(entry['value']) : undefined;
}

export async function getDefaultLanguagePage(
  tenantId: string,
  document: TContentDocument,
  defaultLanguage: TLocaleIsoCode,
): Promise<TMaybeUndefined<TContentDocument>> {
  const { language } = document;

  if (
    !isString(language) ||
    !isLocaleIsoCode(language) ||
    language === defaultLanguage
  ) {
    return undefined;
  }

  const defaultPageId = await findDefaultLanguagePageId(
    tenantId,
    toPublishedId(document._id),
    defaultLanguage,
  );
  return defaultPageId
    ? getCurrentDocument(tenantId, defaultPageId)
    : undefined;
}
