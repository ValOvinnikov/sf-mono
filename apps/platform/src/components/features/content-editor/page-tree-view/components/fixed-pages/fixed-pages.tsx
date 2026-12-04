import { FixedPageItem } from '@platform/components/features/content-editor/page-tree-view/components/fixed-page-item/fixed-page-item';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';

import { pageTreeListVariants } from './fixed-pages-variants';

export type TFixedPagesProps = {
  rows: readonly TPageTreeRow[];
  target: TPageTreeTarget;
  hasLanguages: boolean;
};

export const FixedPages = ({
  rows,
  target,
  hasLanguages,
}: TFixedPagesProps) => (
  <ul className={pageTreeListVariants()}>
    {rows.map((row) => (
      <FixedPageItem
        key={row.id}
        row={row}
        target={target}
        hasLanguages={hasLanguages}
        depth={0}
      />
    ))}
  </ul>
);
