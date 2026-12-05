import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import { PAGE_TREE_GROUP } from '@platform/constants/page-tree';
import type { TPageTree } from '@platform/utils/page-tree/page-tree';
import { countPageStatuses } from '@platform/utils/page-tree-browse/page-tree-browse';
import { pageTreeGroupRows } from '@platform/utils/page-tree-group/page-tree-group';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';
import { useLocale, useTranslations } from 'next-intl';
import { values } from 'remeda';

const { DRAFT, CHANGED } = CONTENT_LIST_STATUS;

export const usePageCategorySummaries = (tree: TPageTree) => {
  const t = useTranslations('pageTree');
  const titleOf = usePageTreeTitle();
  const locale = useLocale();
  const names = new Intl.ListFormat(locale, { type: 'conjunction' });
  const parts = new Intl.ListFormat(locale, { type: 'unit', style: 'short' });

  return values(PAGE_TREE_GROUP).map((group) => {
    const rows = pageTreeGroupRows(tree, group);
    const counts = countPageStatuses(rows, [DRAFT, CHANGED]);
    const attention = parts.format([
      ...(counts[DRAFT]
        ? [t('attention.DRAFT', { count: counts[DRAFT] })]
        : []),
      ...(counts[CHANGED]
        ? [t('attention.CHANGED', { count: counts[CHANGED] })]
        : []),
    ]);
    const pages =
      group === PAGE_TREE_GROUP.ADDED ? '' : names.format(rows.map(titleOf));

    return {
      group,
      title: t(`groups.${group}`),
      count: rows.length,
      description:
        pages && attention
          ? t('groupSummary', { pages, attention })
          : pages || attention || t('nothingWaiting'),
    };
  });
};
