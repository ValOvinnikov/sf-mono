'use client';

import type { TContentListFilter } from '@platform/components/features/content-editor/content-list-filter';
import { DataTableShell } from '@platform/components/shared/data-table-shell';
import { ListSearch } from '@platform/components/shared/list-search';
import { OptionSelect } from '@platform/components/shared/option-select';
import { SegmentedControl } from '@platform/components/shared/segmented-control';
import type { TContentListStatus } from '@platform/constants/content-list';
import {
  PAGE_TREE_FIND_INPUT_ID,
  PAGE_TREE_SORT,
  PAGE_TREE_TOOLBAR_TEST_ID,
  type TPageTreeSort,
} from '@platform/constants/page-tree';
import { SEGMENTED_LAYOUT } from '@platform/constants/segmented-control';
import { SELECT_APPEARANCE } from '@platform/constants/select-appearance';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { values } from 'remeda';

import { pageTreeToolbarVariants } from './page-tree-toolbar-variants';

type TPageTreeSortControl = {
  value: TPageTreeSort;
  onChange: (sort: TPageTreeSort) => void;
};

export type TPageTreeToolbarProps = {
  search: string;
  onSearch: (search: string) => void;
  statusFilter: TContentListFilter<TContentListStatus>;
  onStatus: (status: TContentListStatus) => void;
  sort: TMaybeUndefined<TPageTreeSortControl>;
};

export const PageTreeToolbar = ({
  search,
  onSearch,
  statusFilter,
  onStatus,
  sort,
}: TPageTreeToolbarProps) => {
  const t = useTranslations('pageTree');
  const classes = pageTreeToolbarVariants();

  return (
    <DataTableShell.Toolbar dataTestId={PAGE_TREE_TOOLBAR_TEST_ID}>
      <div className={classes.find()}>
        <ListSearch
          inputId={PAGE_TREE_FIND_INPUT_ID}
          label={t('findLabel')}
          placeholder={t('findPlaceholder')}
          search={search}
          onSearch={onSearch}
        />
      </div>
      <div className={classes.status()}>
        <SegmentedControl<TContentListStatus>
          aria={{ label: statusFilter.label }}
          options={statusFilter.options}
          value={statusFilter.value}
          onChange={onStatus}
          layout={SEGMENTED_LAYOUT.COMPACT_STRIP}
        />
      </div>
      {sort && (
        <div className={classes.sort()}>
          <OptionSelect<TPageTreeSort>
            aria={{ label: t('sortLabel', { sort: t(`sort.${sort.value}`) }) }}
            options={values(PAGE_TREE_SORT).map((value) => ({
              value,
              label: t(`sort.${value}`),
            }))}
            value={sort.value}
            onChange={sort.onChange}
            appearance={SELECT_APPEARANCE.COMPACT}
          />
        </div>
      )}
    </DataTableShell.Toolbar>
  );
};
