import {
  ONE_PER_LANGUAGE_PAGE_TYPES,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TPageListRow } from '@shinefold/db/queries/content-documents/list-page-rows';
import { isDefined, mapToObj } from 'remeda';

export type TListedPageRow = TPageListRow & { isUntranslated: boolean };

type TPageRowsLanguage = {
  defaultLanguage: TLocaleIsoCode;
  shownLanguage: TLocaleIsoCode;
};

const isOnePerLanguage = ({ type }: TPageListRow) =>
  ONE_PER_LANGUAGE_PAGE_TYPES.includes(type);

const isVersionOf =
  (row: TPageListRow) =>
  ({ type, translationGroupId }: TPageListRow): boolean =>
    isOnePerLanguage(row)
      ? type === row.type
      : isDefined(row.translationGroupId) &&
        translationGroupId === row.translationGroupId;

export const untranslatedPageRows = (
  pageRows: readonly TPageListRow[],
  { defaultLanguage, shownLanguage }: TPageRowsLanguage,
): TPageListRow[] => {
  if (shownLanguage === defaultLanguage) return [];

  const shownRows = pageRows.filter(
    ({ language }) => language === shownLanguage,
  );

  return pageRows.filter(
    (row) =>
      row.language === defaultLanguage && !shownRows.some(isVersionOf(row)),
  );
};

export const pageRowsInLanguage = (
  pageRows: readonly TPageListRow[],
  languages: TPageRowsLanguage,
): TPageListRow[] => {
  const filledIn = untranslatedPageRows(pageRows, languages).filter(
    isOnePerLanguage,
  );

  return pageRows.filter(
    (row) => row.language === languages.shownLanguage || filledIn.includes(row),
  );
};

export const listedPageRows = (
  pageRows: readonly TPageListRow[],
  languages: TPageRowsLanguage,
  listsUntranslated: boolean,
): TListedPageRow[] => {
  const inLanguage = pageRowsInLanguage(pageRows, languages);
  const untranslated = untranslatedPageRows(pageRows, languages);
  const groupOf = mapToObj(pageRows, ({ id, translationGroupId }) => [
    id,
    translationGroupId,
  ]);
  const shownParentId = (parentId: TPageListRow['parentId']) => {
    const group = parentId && groupOf[parentId];
    const shownParent =
      group &&
      inLanguage.find(({ translationGroupId }) => translationGroupId === group);

    return shownParent ? shownParent.id : parentId;
  };

  return pageRows.flatMap((row) => {
    const isUntranslated = untranslated.includes(row);
    const isListed =
      inLanguage.includes(row) || (listsUntranslated && isUntranslated);
    if (!isListed) return [];

    return [
      {
        ...row,
        isUntranslated,
        parentId: isUntranslated ? shownParentId(row.parentId) : row.parentId,
      },
    ];
  });
};
