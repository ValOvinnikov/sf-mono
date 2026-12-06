'use client';

import { Tabs } from '@base-ui/react/tabs';
import type { TPageTreeGroup } from '@platform/constants/page-tree';

import { pageCategoryVariants } from './page-category-variants';

export type TPageCategoryProps = {
  group: TPageTreeGroup;
  title: string;
  count: number;
  description: string;
};

export const PageCategory = ({
  group,
  title,
  count,
  description,
}: TPageCategoryProps) => {
  const classes = pageCategoryVariants();

  return (
    <Tabs.Tab value={group} className={classes.tab()}>
      <span className={classes.body()}>
        <span className={classes.title()}>
          {title}
          <span className={classes.count()}>{count}</span>
        </span>
        <span className={classes.description()} title={description}>
          {description}
        </span>
      </span>
    </Tabs.Tab>
  );
};
