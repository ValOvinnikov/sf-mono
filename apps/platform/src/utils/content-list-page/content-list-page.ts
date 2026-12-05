import {
  CONTENT_LIST_PAGE_SIZE,
  CONTENT_LIST_STATUS,
  type TContentListStatus,
} from '@platform/constants/content-list';
import type { TContentListQuery } from '@platform/utils/content-list-query/content-list-query';
import type { TContentListRow } from '@platform/utils/content-list-row/content-list-row';
import {
  slicePage,
  type TPageSlice,
} from '@platform/utils/pagination/pagination';
import { matchesTitleSearch } from '@platform/utils/title-search/title-search';
import type { TLocaleIsoCode } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { mapToObj, values } from 'remeda';

export type TContentListPage = TPageSlice<TContentListRow> & {
  status: TContentListStatus;
  counts: Record<TContentListStatus, number>;
  total: number;
  sectionTotal: number;
  translationLanguage: TMaybeUndefined<TLocaleIsoCode>;
  isMultilingual: boolean;
};

type TContentListShownLanguage = {
  defaultLanguage: TLocaleIsoCode;
  shownLanguage: TLocaleIsoCode;
};

export type TContentListLanguages = TContentListShownLanguage & {
  isMultilingual: boolean;
};

type TContentListSearchScope = TContentListLanguages & {
  locale: TLocaleIsoCode;
  untitledTitle: (type: string) => string;
};

const hasStatus = (status: TContentListStatus) => (row: TContentListRow) =>
  status === CONTENT_LIST_STATUS.ALL || row.status === status;

export const isUntranslated =
  ({ defaultLanguage, shownLanguage }: TContentListShownLanguage) =>
  ({ language, languages, missingLanguages }: TContentListRow) =>
    language
      ? language === defaultLanguage && !languages.includes(shownLanguage)
      : missingLanguages.includes(shownLanguage);

export const contentTranslationLanguage = ({
  isMultilingual,
  defaultLanguage,
  shownLanguage,
}: TContentListLanguages): TMaybeUndefined<TLocaleIsoCode> =>
  isMultilingual && shownLanguage !== defaultLanguage
    ? shownLanguage
    : undefined;

export const toContentListPage = (
  rows: readonly TContentListRow[],
  query: TContentListQuery,
  { locale, untitledTitle, ...languages }: TContentListSearchScope,
): TContentListPage => {
  const { shownLanguage, isMultilingual } = languages;
  const translationLanguage = contentTranslationLanguage(languages);
  const status =
    !translationLanguage && query.status === CONTENT_LIST_STATUS.UNTRANSLATED
      ? CONTENT_LIST_STATUS.ALL
      : query.status;
  const searched = rows.filter(({ title, type }) =>
    matchesTitleSearch(title ?? untitledTitle(type), query.search, locale),
  );
  const isShown = ({ language }: TContentListRow) =>
    !language || language === shownLanguage;
  const shown = searched.filter(isShown);
  const untranslated = translationLanguage
    ? searched.filter(isUntranslated(languages))
    : [];
  const rowsWith = (filterStatus: TContentListStatus) =>
    filterStatus === CONTENT_LIST_STATUS.UNTRANSLATED
      ? untranslated
      : shown.filter(hasStatus(filterStatus));
  const filtered = rowsWith(status);

  return {
    ...slicePage(filtered, query.page, CONTENT_LIST_PAGE_SIZE),
    status,
    counts: mapToObj(values(CONTENT_LIST_STATUS), (filterStatus) => [
      filterStatus,
      rowsWith(filterStatus).length,
    ]),
    total: filtered.length,
    sectionTotal: rows.filter(isShown).length,
    translationLanguage,
    isMultilingual,
  };
};
