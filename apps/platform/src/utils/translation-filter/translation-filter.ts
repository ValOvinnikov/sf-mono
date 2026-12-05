import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

const { ALL, UNTRANSLATED } = CONTENT_LIST_STATUS;

type TTranslationStatus = typeof ALL | typeof UNTRANSLATED;

type TShownLanguage = {
  defaultLanguage: TLocaleIsoCode;
  shownLanguage: TLocaleIsoCode;
};

export type TTranslationFilterScope = TShownLanguage & {
  isMultilingual: boolean;
};

export type TTranslationFilter<TStatus extends string> = {
  translationLanguage: TMaybeUndefined<TLocaleIsoCode>;
  status: TStatus | TTranslationStatus;
};

type TFilteredRowsScope<TRow, TStatus> = TShownLanguage & {
  searched: readonly TRow[];
  shown: readonly TRow[];
  translationLanguage: TMaybeUndefined<TLocaleIsoCode>;
  hasStatus: (status: TStatus) => (row: TRow) => boolean;
};

export const resolveTranslationFilter = <TStatus extends string>(
  status: TStatus | TTranslationStatus,
  { isMultilingual, defaultLanguage, shownLanguage }: TTranslationFilterScope,
): TTranslationFilter<TStatus> => {
  const translationLanguage =
    isMultilingual && shownLanguage !== defaultLanguage
      ? shownLanguage
      : undefined;

  return {
    translationLanguage,
    status: !translationLanguage && status === UNTRANSLATED ? ALL : status,
  };
};

const isUntranslated =
  ({ defaultLanguage, shownLanguage }: TShownLanguage) =>
  ({ language, languages, missingLanguages }: TContentListRow) =>
    language
      ? language === defaultLanguage && !languages.includes(shownLanguage)
      : missingLanguages.includes(shownLanguage);

export const filteredRows = <
  TRow extends TContentListRow,
  TStatus extends string,
>({
  searched,
  shown,
  translationLanguage,
  hasStatus,
  ...languages
}: TFilteredRowsScope<TRow, TStatus>) => {
  const untranslated = translationLanguage
    ? searched.filter(isUntranslated(languages))
    : [];

  return (status: TStatus) =>
    status === UNTRANSLATED ? untranslated : shown.filter(hasStatus(status));
};
