import type { TPageTreeBrowser } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-browser/use-page-tree-browser';
import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import {
  PAGE_TREE_GROUP,
  PAGE_TREE_PAGE_SIZE,
} from '@platform/constants/page-tree';
import { toPageRange } from '@platform/utils/pagination/pagination';
import { useTranslations } from 'next-intl';

import type { TShownAddedPages } from './use-shown-added-pages';

export const usePageTreeSummary = (
  { group, isFound, search, found, foundTotal, counts }: TPageTreeBrowser,
  added: TShownAddedPages,
) => {
  const t = useTranslations('pageTree');
  const tList = useTranslations('contentList');
  const tGuide = useTranslations('guide');
  const isPaged = isFound || group === PAGE_TREE_GROUP.ADDED;
  const shown = isFound ? { ...found, total: foundTotal } : added;
  const { total } = shown;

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
    shownPage: isPaged ? shown.page : 1,
    totalPages: isPaged ? shown.totalPages : 1,
  };
};
