import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { LANDING_PAGE_MAX_DEPTH } from '@shinefold/config/constants';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';

export const findPageTrail = (
  forest: readonly TPageTreeRow[],
  id: string,
): TMaybeUndefined<TPageTreeRow[]> => {
  for (const row of forest) {
    if (row.id === id) return [row];

    const trail = findPageTrail(row.children, id);
    if (trail) return [row, ...trail];
  }

  return undefined;
};

export const findPageRow = (
  forest: readonly TPageTreeRow[],
  id: string,
): TMaybeUndefined<TPageTreeRow> => findPageTrail(forest, id)?.at(-1);

const pageDepth = (forest: readonly TPageTreeRow[], id: string) =>
  findPageTrail(forest, id)?.length ?? 0;

const subtreeHeight = ({ children }: TPageTreeRow): number =>
  1 + Math.max(0, ...children.map(subtreeHeight));

const holdsGuide = (row: TPageTreeRow): boolean =>
  row.isGuide || row.children.some(holdsGuide);

const nestsGuide = (
  forest: readonly TPageTreeRow[],
  row: TPageTreeRow,
  parentId: string,
) =>
  holdsGuide(row) &&
  Boolean(findPageTrail(forest, parentId)?.some(({ isGuide }) => isGuide));

export const siblingRows = (
  forest: readonly TPageTreeRow[],
  parentId: TMaybeNull<string>,
): readonly TPageTreeRow[] =>
  parentId ? (findPageRow(forest, parentId)?.children ?? []) : forest;

export const canAddSubPage = (forest: readonly TPageTreeRow[], id: string) =>
  pageDepth(forest, id) < LANDING_PAGE_MAX_DEPTH;

export const canPlaceUnder = (
  forest: readonly TPageTreeRow[],
  id: string,
  parentId: TMaybeNull<string>,
): boolean => {
  const row = findPageRow(forest, id);
  if (!row) return false;
  if (!parentId) return true;

  const parent = findPageRow(forest, parentId);

  return (
    Boolean(parent) &&
    parent?.language === row.language &&
    !findPageRow([row], parentId) &&
    pageDepth(forest, parentId) + subtreeHeight(row) <=
      LANDING_PAGE_MAX_DEPTH &&
    !nestsGuide(forest, row, parentId)
  );
};
