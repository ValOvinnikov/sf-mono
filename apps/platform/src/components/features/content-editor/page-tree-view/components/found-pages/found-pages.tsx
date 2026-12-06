'use client';

import { pageTreeListVariants } from '@platform/components/features/content-editor/page-tree-view/components/fixed-pages/fixed-pages-variants';
import { FoundPageItem } from '@platform/components/features/content-editor/page-tree-view/components/found-page-item/found-page-item';
import type { TPageTreeViewTarget } from '@platform/utils/page-tree/page-tree';
import type { TFoundPage } from '@platform/utils/page-tree-browse/page-tree-browse';

export type TFoundPagesProps = {
  found: readonly TFoundPage[];
  target: TPageTreeViewTarget;
};

export const FoundPages = ({ found, target }: TFoundPagesProps) => (
  <ul className={pageTreeListVariants()}>
    {found.map((page) => (
      <FoundPageItem key={page.row.id} found={page} target={target} />
    ))}
  </ul>
);
