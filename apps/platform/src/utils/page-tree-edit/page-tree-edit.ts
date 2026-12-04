import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { sortPagesByTitle } from '@platform/utils/page-tree-forest/page-tree-forest';
import { findPageRow } from '@platform/utils/page-tree-placement/page-tree-placement';
import type { TMaybeNull } from '@shinefold/config/types';
import { indexBy, isDefined } from 'remeda';

const mapChildren = (
  forest: readonly TPageTreeRow[],
  parentId: TMaybeNull<string>,
  change: (children: readonly TPageTreeRow[]) => TPageTreeRow[],
): TPageTreeRow[] => {
  if (!parentId) return change(forest);

  return forest.map((row) => ({
    ...row,
    children:
      row.id === parentId
        ? change(row.children)
        : mapChildren(row.children, parentId, change),
  }));
};

export const reorderPageSiblings = (
  forest: readonly TPageTreeRow[],
  parentId: TMaybeNull<string>,
  orderedIds: readonly string[],
): TPageTreeRow[] =>
  mapChildren(forest, parentId, (children) => {
    const childrenById = indexBy(children, ({ id }) => id);

    return orderedIds.map((id) => childrenById[id]).filter(isDefined);
  });

const withoutPage = (
  forest: readonly TPageTreeRow[],
  id: string,
): TPageTreeRow[] =>
  forest
    .filter((row) => row.id !== id)
    .map((row) => ({ ...row, children: withoutPage(row.children, id) }));

export const movePageUnder = (
  forest: readonly TPageTreeRow[],
  id: string,
  parentId: TMaybeNull<string>,
): TPageTreeRow[] => {
  const row = findPageRow(forest, id);
  if (!row) return [...forest];

  return mapChildren(withoutPage(forest, id), parentId, (children) => {
    const placed = [...children, { ...row, parentId }];
    return parentId ? placed : sortPagesByTitle(placed);
  });
};
