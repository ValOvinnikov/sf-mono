import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import {
  landingPath,
  type TLandingPathRow,
} from '@platform/utils/page-tree-forest/page-tree-forest';
import { routes } from '@shinefold/config/routes';
import type { TPageListRow } from '@shinefold/db/queries/content-documents/list-page-rows';
import { fromEntries, indexBy } from 'remeda';

export const landingPageAddresses = (
  pageRows: readonly TPageListRow[],
  language: string,
): Record<string, string> => {
  const landing: TLandingPathRow[] = pageRows
    .filter((row) => row.type === ADDED_PAGE_TYPE && row.language === language)
    .map(({ id, parentId, slug }) => ({
      id,
      parentId: parentId ?? null,
      slug,
    }));
  const rowsById = indexBy(landing, ({ id }) => id);

  return fromEntries(
    landing.flatMap((row) => {
      const path = landingPath(row, rowsById);

      return path ? [[row.id, routes.landingPage(path)] as const] : [];
    }),
  );
};
