import 'server-only';

import {
  TRANSLATION_STATE,
  type TTranslationState,
} from '@platform/constants/content-language';
import { LOCKED_PAGE_TYPE } from '@platform/constants/page-tree';
import { contentRowLanguage } from '@platform/utils/content-row-language/content-row-language';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import {
  type TLocaleIsoCode,
  TRANSLATED_PAGES,
} from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { queries } from '@shinefold/db';

import { offeredContentLanguages } from './resolve-content-language-state';

export type TPageTranslations = {
  language: TLocaleIsoCode;
  versionIds: Partial<Record<TLocaleIsoCode, string>>;
  states: Partial<Record<TLocaleIsoCode, TTranslationState>>;
};

export const isTranslatedPageType = (type: string): boolean =>
  TRANSLATED_PAGES.some((page) => page.type === type);

export const loadPageTranslations = async (
  tenant: TPlatformTenant,
  { _id: id, _type: type, language }: TContentDocument,
): Promise<TMaybeUndefined<TPageTranslations>> => {
  if (!isTranslatedPageType(type)) return undefined;

  const { locale } = tenant;
  const ownLanguage = contentRowLanguage(language, locale);
  const translations =
    await queries.contentDocuments.listContentDocumentTranslations(
      tenant.id,
      id,
    );
  const versionIds: TPageTranslations['versionIds'] = { [ownLanguage]: id };
  const trashed = new Set<TLocaleIsoCode>();

  for (const translation of translations) {
    const translationLanguage = contentRowLanguage(
      translation.language,
      locale,
    );
    if (translation.isInTrash) {
      trashed.add(translationLanguage);
    } else {
      versionIds[translationLanguage] ??= translation.id;
    }
  }

  const missingState =
    type === LOCKED_PAGE_TYPE
      ? TRANSLATION_STATE.BEING_ADDED
      : TRANSLATION_STATE.MISSING;
  const states: TPageTranslations['states'] = {};
  for (const offered of offeredContentLanguages(tenant).offered) {
    if (versionIds[offered]) continue;
    states[offered] = trashed.has(offered)
      ? TRANSLATION_STATE.IN_TRASH
      : missingState;
  }

  return { language: ownLanguage, versionIds, states };
};
