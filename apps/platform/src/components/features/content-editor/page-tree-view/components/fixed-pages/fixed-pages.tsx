import { FixedPageItem } from '@platform/components/features/content-editor/page-tree-view/components/fixed-page-item/fixed-page-item';
import type {
  TPageTreeRow,
  TPageTreeViewTarget,
} from '@platform/utils/page-tree/page-tree';

import { pageTreeListVariants } from './fixed-pages-variants';

export type TFixedPagesProps = {
  rows: readonly TPageTreeRow[];
  target: TPageTreeViewTarget;
};

export const FixedPages = ({ rows, target }: TFixedPagesProps) => (
  <ul className={pageTreeListVariants()}>
    {rows.map((row) => (
      <FixedPageItem key={row.id} row={row} target={target} depth={0} />
    ))}
  </ul>
);
