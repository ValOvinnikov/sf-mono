'use client';

import { AddedPageGroup } from '@platform/components/features/content-editor/page-tree-view/components/added-page-group/added-page-group';
import {
  PAGE_TREE_PAGE_SIZE,
  type TPageTreeSort,
} from '@platform/constants/page-tree';
import type {
  TPageTreeRow,
  TPageTreeViewTarget,
} from '@platform/utils/page-tree/page-tree';
import { sortTopLevelPages } from '@platform/utils/page-tree-browse/page-tree-browse';
import { slicePage } from '@platform/utils/pagination/pagination';

import { AddedPagesContext } from './added-pages-context';
import { useAddedPages } from './use-added-pages';

type TAddedPagesShown = {
  sort: TPageTreeSort;
  page: number;
};

export type TAddedPagesProps = {
  forest: TPageTreeRow[];
  target: TPageTreeViewTarget;
  shown: TAddedPagesShown;
};

export const AddedPages = ({ forest, target, shown }: TAddedPagesProps) => {
  const context = useAddedPages(forest, target);
  const { rows } = slicePage(
    sortTopLevelPages(context.forest, shown.sort),
    shown.page,
    PAGE_TREE_PAGE_SIZE,
  );

  return (
    <AddedPagesContext value={context}>
      <AddedPageGroup parentId={null} rows={rows} depth={0} />
    </AddedPagesContext>
  );
};
