'use client';

import { useDataTableShellLoading } from '@platform/components/shared/data-table-shell/data-table-shell-loading-context';
import { FormField } from '@platform/components/shared/form-field';
import { ListSearch } from '@platform/components/shared/list-search';
import { OptionSelect } from '@platform/components/shared/option-select';
import { SegmentedControl } from '@platform/components/shared/segmented-control';
import {
  CONTENT_LIST_FILTER_CONTROL,
  CONTENT_LIST_SEARCH_INPUT_ID,
  type TContentListFilterControl,
} from '@platform/constants/content-list';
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
  control?: TContentListFilterControl;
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
  const {
    filter: filterClass,
    select,
    search: searchClass,
  } = contentListToolbarVariants();
  const choose = (next: TValue) =>
    navigate({ filter: next }, () => setOptimisticValue(next));
  const search = (
    <ListSearch
      inputId={CONTENT_LIST_SEARCH_INPUT_ID}
      label={t('searchLabel')}
      placeholder={searchPlaceholder}
      search={location.search}
      onSearch={(next) => navigateInPlace({ search: next })}
    />
  );

  if (filter.control === CONTENT_LIST_FILTER_CONTROL.SELECT) {
    return (
      <>
        <div className={select()}>
          <FormField label={filter.label}>
            <OptionSelect<TValue>
              options={filter.options}
              value={value}
              onChange={choose}
            />
          </FormField>
        </div>
        <div className={searchClass()}>{search}</div>
      </>
    );
  }

  return (
    <>
      {search}
      <div className={filterClass()}>
        <SegmentedControl<TValue>
          aria={{ label: filter.label }}
          options={filter.options}
          value={value}
          onChange={choose}
          layout={SEGMENTED_LAYOUT.STRIP}
        />
      </div>
    </>
  );
};
