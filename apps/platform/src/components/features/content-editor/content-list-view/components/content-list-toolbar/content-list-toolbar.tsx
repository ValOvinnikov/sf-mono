'use client';

import { useDataTableShellLoading } from '@platform/components/shared/data-table-shell/data-table-shell-loading-context';
import { ListSearch } from '@platform/components/shared/list-search';
import { SegmentedControl } from '@platform/components/shared/segmented-control';
import {
  CONTENT_LIST_SEARCH_INPUT_ID,
  type TContentListStatus,
} from '@platform/constants/content-list';
import { SEGMENTED_LAYOUT } from '@platform/constants/segmented-control';
import {
  contentListHref,
  type TContentListQuery,
} from '@platform/utils/content-list-query/content-list-query';
import { useListNavigation } from '@platform/utils/use-list-navigation/use-list-navigation';
import { useTranslations } from 'next-intl';
import { useOptimistic } from 'react';

import { contentListToolbarVariants } from './content-list-toolbar-variants';

export type TContentListToolbarProps = {
  query: TContentListQuery;
  counts: Record<TContentListStatus, number>;
  statuses: readonly TContentListStatus[];
  listPath: string;
  searchPlaceholder?: string;
};

export const ContentListToolbar = ({
  query,
  counts,
  statuses,
  listPath,
  searchPlaceholder,
}: TContentListToolbarProps) => {
  const t = useTranslations('contentList');
  const { startTransition } = useDataTableShellLoading();
  const { navigate, navigateInPlace } = useListNavigation(
    query,
    (next) => contentListHref(listPath, next),
    startTransition,
  );
  const [status, setOptimisticStatus] = useOptimistic(query.status);
  const { filter } = contentListToolbarVariants();

  const handleStatusChange = (next: TContentListStatus) => {
    navigate({ status: next }, () => setOptimisticStatus(next));
  };

  return (
    <>
      <ListSearch
        inputId={CONTENT_LIST_SEARCH_INPUT_ID}
        label={t('searchLabel')}
        placeholder={searchPlaceholder}
        search={query.search}
        onSearch={(search) => navigateInPlace({ search })}
      />
      <div className={filter()}>
        <SegmentedControl<TContentListStatus>
          aria={{ label: t('columnStatus') }}
          options={statuses.map((value) => ({
            value,
            label: t(`status.${value}`, { count: counts[value] }),
          }))}
          value={status}
          onChange={handleStatusChange}
          layout={SEGMENTED_LAYOUT.STRIP}
        />
      </div>
    </>
  );
};
