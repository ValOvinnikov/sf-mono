import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

export const filterPageTree = (
  top: TPageTreeRow,
  matches: (row: TPageTreeRow) => boolean,
): TPageTreeRow => {
  const keep = (row: TPageTreeRow): TMaybeUndefined<TPageTreeRow> => {
    const children = row.children.flatMap((child) => keep(child) ?? []);

    return matches(row) || hasArrayGotItems(children)
      ? { ...row, children }
      : undefined;
  };

  return {
    ...top,
    children: top.children.flatMap((chapter) => keep(chapter) ?? []),
  };
};
