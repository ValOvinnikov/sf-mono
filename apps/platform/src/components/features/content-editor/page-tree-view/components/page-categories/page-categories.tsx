'use client';

import { Tabs } from '@base-ui/react/tabs';
import { PageCategory } from '@platform/components/features/content-editor/page-tree-view/components/page-category/page-category';
import type { TPageTree } from '@platform/utils/page-tree/page-tree';
import { useTranslations } from 'next-intl';

import { pageCategoriesVariants } from './page-categories-variants';
import { usePageCategorySummaries } from './use-page-category-summaries';

export type TPageCategoriesProps = {
  tree: TPageTree;
  listPath: string;
};

export const PageCategories = ({ tree, listPath }: TPageCategoriesProps) => {
  const t = useTranslations('pageTree');
  const summaries = usePageCategorySummaries(tree, listPath);

  return (
    <Tabs.List
      aria-label={t('groupsLabel')}
      className={pageCategoriesVariants()}
    >
      {summaries.map((summary) => (
        <PageCategory key={summary.group} {...summary} />
      ))}
    </Tabs.List>
  );
};
