import {
  ONE_PER_LANGUAGE_PAGE_TYPES,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TPageListRow } from '@shinefold/db/queries/content-documents/list-page-rows';

type TPageRowsLanguage = {
  defaultLanguage: TLocaleIsoCode;
  shownLanguage: TLocaleIsoCode;
};

export const pageRowsInLanguage = (
  pageRows: readonly TPageListRow[],
  { defaultLanguage, shownLanguage }: TPageRowsLanguage,
): TPageListRow[] => {
  const shownTypes = pageRows
    .filter(({ language }) => language === shownLanguage)
    .map(({ type }) => type);

  return pageRows.filter(
    ({ language, type }) =>
      language === shownLanguage ||
      (language === defaultLanguage &&
        ONE_PER_LANGUAGE_PAGE_TYPES.includes(type) &&
        !shownTypes.includes(type)),
  );
};
