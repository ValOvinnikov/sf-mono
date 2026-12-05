import {
  PAGE_TREE_GROUP,
  type TPageTreeGroup,
} from '@platform/constants/page-tree';
import type {
  TPageTree,
  TPageTreeRow,
} from '@platform/utils/page-tree/page-tree';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isOneOf } from '@shinefold/utils/primitives';
import { values } from 'remeda';

export const toPageTreeGroup = (
  value: TMaybeUndefined<string>,
): TPageTreeGroup =>
  isOneOf(values(PAGE_TREE_GROUP), value) ? value : PAGE_TREE_GROUP.ADDED;

export const pageTreeGroupRows = (
  tree: TPageTree,
  group: TPageTreeGroup,
): TPageTreeRow[] => {
  switch (group) {
    case PAGE_TREE_GROUP.SITE:
      return tree.site;
    case PAGE_TREE_GROUP.LEGAL:
      return tree.legal;
    default:
      return tree.added;
  }
};
