import {
  type TContentListLanguages,
  toContentListRows,
} from '@platform/utils/content-list-row/content-list-row';
import { listedPageRows } from '@platform/utils/page-rows-in-language/page-rows-in-language';
import type { TPageTreeInput } from '@platform/utils/page-tree-forest/page-tree-forest';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TPageListRow } from '@shinefold/db/queries/content-documents/list-page-rows';
import { indexBy } from 'remeda';

type TPageTreeInputLanguages = TContentListLanguages & {
  shownLanguage: TLocaleIsoCode;
  listsUntranslated: boolean;
};

export const pageTreeInputs = (
  pageRows: readonly TPageListRow[],
  documentHref: (id: string) => string,
  {
    shownLanguage,
    listsUntranslated,
    ...contentLanguages
  }: TPageTreeInputLanguages,
): TPageTreeInput[] => {
  const listRowsById = indexBy(
    toContentListRows(
      pageRows.map((row) => ({ ...row, missingLanguages: undefined })),
      contentLanguages,
      documentHref,
    ),
    ({ id }) => id,
  );

  return listedPageRows(
    pageRows,
    { defaultLanguage: contentLanguages.defaultLanguage, shownLanguage },
    listsUntranslated,
  ).flatMap((row) => {
    const listRow = listRowsById[row.id];
    if (!listRow) return [];

    return [
      {
        ...listRow,
        ...(row.isUntranslated
          ? {
              language: contentLanguages.defaultLanguage,
              languages: [...listRow.languages, shownLanguage],
              missingLanguages: [shownLanguage],
            }
          : { language: shownLanguage }),
        revision: row.revision,
        parentId: row.parentId ?? null,
        isGuide: row.hasSectionNavigation,
        slug: row.slug,
      },
    ];
  });
};
