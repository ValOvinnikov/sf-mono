'use client';

import { useDataTableShellLoading } from '@platform/components/shared/data-table-shell/data-table-shell-loading-context';
import { ListSearch } from '@platform/components/shared/list-search';
import { SegmentedControl } from '@platform/components/shared/segmented-control';
import { CONTENT_LIST_SEARCH_INPUT_ID } from '@platform/constants/content-list';
import { SEGMENTED_LAYOUT } from '@platform/constants/segmented-control';
import {
  listHref,
  type TListFilterParam,
  type TListLocation,
} from '@platform/utils/content-list-query/content-list-query';
import { useListNavigation } from '@platform/utils/use-list-navigation/use-list-navigation';
import { useTranslations } from 'next-intl';
import { useOptimistic } from 'react';

import { contentListToolbarVariants } from './content-list-toolbar-variants';

export type TContentListFilterOption<TValue extends string> = {
  value: TValue;
  label: string;
};

type TContentListFilter<TValue extends string> = TListFilterParam & {
  label: string;
  value: TValue;
  options: TContentListFilterOption<TValue>[];
};

export type TContentListToolbarProps<TValue extends string> = {
  location: TListLocation;
  filter: TContentListFilter<TValue>;
  listPath: string;
  searchPlaceholder?: string;
};

export const ContentListToolbar = <TValue extends string>({
  location,
  filter,
  listPath,
  searchPlaceholder,
}: TContentListToolbarProps<TValue>) => {
  const t = useTranslations('contentList');
  const { startTransition } = useDataTableShellLoading();
  const { navigate, navigateInPlace } = useListNavigation(
    { ...location, filter: filter.value },
    (next) => listHref(listPath, filter, next),
    startTransition,
  );
  const [value, setOptimisticValue] = useOptimistic(filter.value);
  const { filter: filterClass } = contentListToolbarVariants();

  return (
    <>
      <ListSearch
        inputId={CONTENT_LIST_SEARCH_INPUT_ID}
        label={t('searchLabel')}
        placeholder={searchPlaceholder}
        search={location.search}
        onSearch={(search) => navigateInPlace({ search })}
      />
      <div className={filterClass()}>
        <SegmentedControl<TValue>
          aria={{ label: filter.label }}
          options={filter.options}
          value={value}
          onChange={(next) =>
            navigate({ filter: next }, () => setOptimisticValue(next))
          }
          layout={SEGMENTED_LAYOUT.STRIP}
        />
      </div>
    </>
  );
};
