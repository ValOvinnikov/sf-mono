import { useAddedPages } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/use-added-pages';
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

export type TShownAddedPagesInput = {
  forest: TPageTreeRow[];
  target: TPageTreeViewTarget;
  sort: TPageTreeSort;
  page: number;
};

export const useShownAddedPages = ({
  forest,
  target,
  sort,
  page,
}: TShownAddedPagesInput) => {
  const context = useAddedPages(forest, target);
  const sorted = sortTopLevelPages(context.forest, sort);

  return {
    context,
    total: sorted.length,
    ...slicePage(sorted, page, PAGE_TREE_PAGE_SIZE),
  };
};

export type TShownAddedPages = ReturnType<typeof useShownAddedPages>;
