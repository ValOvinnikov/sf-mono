import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import {
  PAGE_TREE_GROUP,
  PAGE_TREE_PAGE_SIZE,
} from '@platform/constants/page-tree';
import type { TPageTree } from '@platform/utils/page-tree/page-tree';
import { pageTreeGroupRows } from '@platform/utils/page-tree-group/page-tree-group';
import { countPages, toPageRange } from '@platform/utils/pagination/pagination';
import { useTranslations } from 'next-intl';

import type { usePageTreeBrowser } from './use-page-tree-browser';

type TPageTreeBrowserState = ReturnType<typeof usePageTreeBrowser>;

export const usePageTreeSummary = (
  tree: TPageTree,
  { group, isFound, search, page, foundTotal, counts }: TPageTreeBrowserState,
) => {
  const t = useTranslations('pageTree');
  const tList = useTranslations('contentList');
  const tGuide = useTranslations('guide');
  const isPaged = isFound || group === PAGE_TREE_GROUP.ADDED;
  const total = isFound ? foundTotal : pageTreeGroupRows(tree, group).length;
  const rowCount = Math.min(
    PAGE_TREE_PAGE_SIZE,
    total - (page - 1) * PAGE_TREE_PAGE_SIZE,
  );

  const summary = () => {
    if (search) return t('matches', { count: total, search });
    if (isFound) return tGuide('pageCount', { count: total });
    if (!isPaged || total === 0) {
      return tGuide('pageCount', { count: counts[CONTENT_LIST_STATUS.ALL] });
    }
    return tList(
      'showing',
      toPageRange({ page, pageSize: PAGE_TREE_PAGE_SIZE, rowCount, total }),
    );
  };

  return {
    summary: summary(),
    totalPages: isPaged ? countPages(total, PAGE_TREE_PAGE_SIZE) : 1,
  };
};
