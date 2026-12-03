import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { routes } from '@shinefold/config/routes';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { groupBy, isDefined, omit, sortBy } from 'remeda';

export type TPageTreeInput = Omit<TPageTreeRow, 'address' | 'children'> & {
  slug: TMaybeUndefined<string>;
};

const landingPath = (
  row: TPageTreeInput,
  rowsById: Record<string, TPageTreeInput>,
): TMaybeUndefined<string> => {
  const parent = row.parentId ? rowsById[row.parentId] : undefined;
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
  const childrenOf = groupBy(landing, ({ parentId }) =>
    parentId && rowsById[parentId] ? parentId : '',
  );
  const build = (parentKey: string): TPageTreeRow[] =>
    sortBy(
      childrenOf[parentKey] ?? [],
      [({ id }) => (isDefined(orderRanks[id]) ? 0 : 1), 'asc'],
      [({ id }) => orderRanks[id] ?? '', 'asc'],
      [({ title }) => title ?? '', 'asc'],
    ).map((row) => {
      const path = landingPath(row, rowsById);

      return {
        ...omit(row, ['slug']),
        address: path && routes.landingPage(path),
        children: build(row.id),
      };
    });

  return build('');
};
