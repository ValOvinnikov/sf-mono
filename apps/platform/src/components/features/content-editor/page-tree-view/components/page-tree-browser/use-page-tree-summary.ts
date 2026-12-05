import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import {
  PAGE_TREE_GROUP,
  PAGE_TREE_PAGE_SIZE,
} from '@platform/constants/page-tree';
import type { TPageTree } from '@platform/utils/page-tree/page-tree';
import { pageTreeGroupRows } from '@platform/utils/page-tree-group/page-tree-group';
import { slicePage, toPageRange } from '@platform/utils/pagination/pagination';
import { useTranslations } from 'next-intl';

import type { TPageTreeBrowser } from './use-page-tree-browser';

export const usePageTreeSummary = (
  tree: TPageTree,
  { group, isFound, search, page, found, foundTotal, counts }: TPageTreeBrowser,
) => {
  const t = useTranslations('pageTree');
  const tList = useTranslations('contentList');
  const tGuide = useTranslations('guide');
  const isPaged = isFound || group === PAGE_TREE_GROUP.ADDED;
  const total = isFound ? foundTotal : pageTreeGroupRows(tree, group).length;
  const shown = isFound
    ? found
    : slicePage(pageTreeGroupRows(tree, group), page, PAGE_TREE_PAGE_SIZE);

  const summary = () => {
    if (search) return t('matches', { count: total, search });
    if (isFound) return tGuide('pageCount', { count: total });
    if (!isPaged || total === 0) {
      return tGuide('pageCount', { count: counts[CONTENT_LIST_STATUS.ALL] });
    }
    return tList(
      'showing',
      toPageRange({
        page: shown.page,
        pageSize: PAGE_TREE_PAGE_SIZE,
        rowCount: shown.rows.length,
        total,
      }),
    );
  };

  return {
    summary: summary(),
    shownPage: shown.page,
    totalPages: isPaged ? shown.totalPages : 1,
  };
};
