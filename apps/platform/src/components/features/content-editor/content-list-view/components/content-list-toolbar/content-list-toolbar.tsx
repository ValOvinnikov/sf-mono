'use client';

import {
  ContentListFilter,
  type TContentListFilter,
} from '@platform/components/features/content-editor/content-list-filter';
import { useDataTableShellLoading } from '@platform/components/shared/data-table-shell/data-table-shell-loading-context';
import { ListSearch } from '@platform/components/shared/list-search';
import {
  CONTENT_LIST_FILTER_CONTROL,
  CONTENT_LIST_SEARCH_INPUT_ID,
} from '@platform/constants/content-list';
import {
  listHref,
  type TListLocation,
} from '@platform/utils/content-list-query/content-list-query';
import { useListNavigation } from '@platform/utils/use-list-navigation/use-list-navigation';
import { useTranslations } from 'next-intl';

import { contentListToolbarVariants } from './content-list-toolbar-variants';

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
  const { navigateInPlace } = useListNavigation(
    { ...location, filter: filter.value },
    (next) => listHref(listPath, filter, next),
    startTransition,
  );
  const {
    filter: filterClass,
    select,
    search: searchClass,
  } = contentListToolbarVariants();
  const listFilter = (
    <ContentListFilter
      filter={filter}
      listPath={listPath}
      location={location}
      startTransition={startTransition}
    />
  );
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
        <div className={select()}>{listFilter}</div>
        <div className={searchClass()}>{search}</div>
      </>
    );
  }

  return (
    <>
      {search}
      <div className={filterClass()}>{listFilter}</div>
    </>
  );
};
