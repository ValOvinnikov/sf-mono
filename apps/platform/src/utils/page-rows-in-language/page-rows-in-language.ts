import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TPageListRow } from '@shinefold/db/queries/content-documents/list-page-rows';

type TPageRowsLanguage = {
  defaultLanguage: TLocaleIsoCode;
  shownLanguage: TLocaleIsoCode;
};

export const pageRowsInLanguage = (
  pageRows: readonly TPageListRow[],
  oncePerLanguageTypes: readonly string[],
  { defaultLanguage, shownLanguage }: TPageRowsLanguage,
): TPageListRow[] => {
  const shownTypes = pageRows
    .filter(({ language }) => language === shownLanguage)
    .map(({ type }) => type);

  return pageRows.filter(
    ({ language, type }) =>
      language === shownLanguage ||
      (language === defaultLanguage &&
        oncePerLanguageTypes.includes(type) &&
        !shownTypes.includes(type)),
  );
};
