import {
  CONTENT_LIST_STATUS,
  type TContentListStatus,
} from '@platform/constants/content-list';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

type TTranslationFilterScope = {
  isMultilingual: boolean;
  defaultLanguage: TLocaleIsoCode;
  shownLanguage: TLocaleIsoCode;
};

export type TTranslationFilter = {
  translationLanguage: TMaybeUndefined<TLocaleIsoCode>;
  status: TContentListStatus;
};

export const resolveTranslationFilter = (
  status: TContentListStatus,
  { isMultilingual, defaultLanguage, shownLanguage }: TTranslationFilterScope,
): TTranslationFilter => {
  const translationLanguage =
    isMultilingual && shownLanguage !== defaultLanguage
      ? shownLanguage
      : undefined;

  return {
    translationLanguage,
    status:
      !translationLanguage && status === CONTENT_LIST_STATUS.UNTRANSLATED
        ? CONTENT_LIST_STATUS.ALL
        : status,
  };
};
