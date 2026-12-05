import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

const { ALL, UNTRANSLATED } = CONTENT_LIST_STATUS;

type TTranslationFilterValue = typeof ALL | typeof UNTRANSLATED;

type TShownLanguage = {
  defaultLanguage: TLocaleIsoCode;
  shownLanguage: TLocaleIsoCode;
};

export type TTranslationFilterScope = TShownLanguage & {
  isMultilingual: boolean;
};

export type TTranslationFilter<TFilter extends string> = {
  translationLanguage: TMaybeUndefined<TLocaleIsoCode>;
  filter: TFilter | TTranslationFilterValue;
};

type TFilteredRowsScope<TRow, TFilter> = TShownLanguage & {
  searched: readonly TRow[];
  shown: readonly TRow[];
  translationLanguage: TMaybeUndefined<TLocaleIsoCode>;
  hasFilter: (filter: TFilter) => (row: TRow) => boolean;
};

export const resolveTranslationFilter = <TFilter extends string>(
  filter: TFilter | TTranslationFilterValue,
  { isMultilingual, defaultLanguage, shownLanguage }: TTranslationFilterScope,
): TTranslationFilter<TFilter> => {
  const translationLanguage =
    isMultilingual && shownLanguage !== defaultLanguage
      ? shownLanguage
      : undefined;

  return {
    translationLanguage,
    filter: !translationLanguage && filter === UNTRANSLATED ? ALL : filter,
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
  TFilter extends string,
>({
  searched,
  shown,
  translationLanguage,
  hasFilter,
  ...languages
}: TFilteredRowsScope<TRow, TFilter>) => {
  const untranslated = translationLanguage
    ? searched.filter(isUntranslated(languages))
    : [];

  return (filter: TFilter) =>
    filter === UNTRANSLATED ? untranslated : shown.filter(hasFilter(filter));
};
