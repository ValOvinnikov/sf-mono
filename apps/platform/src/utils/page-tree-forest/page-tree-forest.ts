import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { routes } from '@shinefold/config/routes';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { groupBy, isDefined, omit, sortBy } from 'remeda';

export type TPageTreeInput = Omit<TPageTreeRow, 'address' | 'children'> & {
  slug: TMaybeUndefined<string>;
};

export type TLandingPathRow = Pick<TPageTreeInput, 'id' | 'parentId' | 'slug'>;

export const sortPagesByTitle = <
  T extends Pick<TPageTreeRow, 'title' | 'language'>,
>(
  rows: readonly T[],
): T[] => {
  const { compare } = new Intl.Collator(rows[0]?.language, { numeric: true });

  return rows.toSorted((a, b) => compare(a.title ?? '', b.title ?? ''));
};

const isInParentLoop = (
  row: TLandingPathRow,
  rowsById: Record<string, TLandingPathRow>,
): boolean => {
  const seen = new Set<string>();
  let parentId = row.parentId;

  while (parentId && rowsById[parentId] && !seen.has(parentId)) {
    if (parentId === row.id) return true;
    seen.add(parentId);
    parentId = rowsById[parentId]?.parentId ?? null;
  }

  return false;
};

const placedParentId = (
  row: TLandingPathRow,
  rowsById: Record<string, TLandingPathRow>,
): TMaybeNull<string> =>
  row.parentId && rowsById[row.parentId] && !isInParentLoop(row, rowsById)
    ? row.parentId
    : null;

export const landingPath = (
  row: TLandingPathRow,
  rowsById: Record<string, TLandingPathRow>,
): TMaybeUndefined<string> => {
  const parentId = placedParentId(row, rowsById);
  const parent = parentId ? rowsById[parentId] : undefined;
  if (!row.slug) return undefined;
  if (!parent) return row.slug;

  const parentPath = landingPath(parent, rowsById);
  return parentPath && `${parentPath}/${row.slug}`;
};

export const buildAddedForest = (
  landing: readonly TPageTreeInput[],
  rowsById: Record<string, TPageTreeInput>,
  orderRanks: Record<string, TMaybeUndefined<string>>,
): TPageTreeRow[] => {
  const childrenOf = groupBy(
    landing,
    (row) => placedParentId(row, rowsById) ?? '',
  );
  const inOrder = (parentKey: string): TPageTreeInput[] => {
    const rows = childrenOf[parentKey] ?? [];
    if (!parentKey) return sortPagesByTitle(rows);

    return sortBy(
      rows,
      [({ id }) => (isDefined(orderRanks[id]) ? 0 : 1), 'asc'],
      [({ id }) => orderRanks[id] ?? '', 'asc'],
      [({ title }) => title ?? '', 'asc'],
    );
  };
  const build = (parentKey: string): TPageTreeRow[] =>
    inOrder(parentKey).map((row) => {
      const path = landingPath(row, rowsById);

      return {
        ...omit(row, ['slug']),
        parentId: placedParentId(row, rowsById),
        address: path && routes.landingPage(path),
        children: build(row.id),
      };
    });

  return build('');
};
