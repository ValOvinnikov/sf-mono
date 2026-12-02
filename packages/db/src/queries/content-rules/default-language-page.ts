import {
  isLocaleIsoCode,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';
import { toPublishedId } from '@shinefold/utils/sanity-document-id';

import { getCurrentDocument } from './current-documents';
import { listTranslations } from './translation-group';

async function findDefaultLanguagePageId(
  tenantId: string,
  pageId: string,
  defaultLanguage: TLocaleIsoCode,
): Promise<TMaybeUndefined<string>> {
  const translations = await listTranslations(tenantId, pageId);

  return translations.find(({ language }) => language === defaultLanguage)?.id;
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
