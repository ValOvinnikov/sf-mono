import type { TPaginationTarget } from '@platform/components/shared/pagination';
import {
  mediaListHref,
  type TMediaListQuery,
} from '@platform/utils/media-list-query/media-list-query';
import { useListNavigation } from '@platform/utils/use-list-navigation/use-list-navigation';
import type { TMediaSort, TMediaUsage } from '@shinefold/config/constants';
import { useOptimistic } from 'react';

import type { TMediaGridMode } from './media-grid-choice';

export const useMediaGridNavigation = (
  listQuery: TMediaListQuery,
  { basePath = '', choice }: TMediaGridMode,
) => {
  const link = useListNavigation(listQuery, (next) =>
    mediaListHref(basePath, next),
  );
  const [optimisticSort, setOptimisticSort] = useOptimistic(listQuery.sort);
  const [optimisticUsage, setOptimisticUsage] = useOptimistic(listQuery.usage);

  if (choice) {
    const { isPending, onQuery } = choice;
    const pageTarget: TPaginationTarget = {
      onPageChange: (page) => onQuery({ page }),
    };

    return {
      isPending,
      sort: listQuery.sort,
      usage: listQuery.usage,
      onSearch: (search: string) => onQuery({ page: 1, search }),
      onSort: (sort: TMediaSort) => onQuery({ page: 1, sort }),
      onUsage: (usage: TMediaUsage) => onQuery({ page: 1, usage }),
      pageTarget,
    };
  }

  const pageTarget: TPaginationTarget = {
    pageHref: (page) => mediaListHref(basePath, { ...listQuery, page }),
  };

  return {
    isPending: link.isPending,
    sort: optimisticSort,
    usage: optimisticUsage,
    onSearch: (search: string) => link.navigate({ search }),
    onSort: (sort: TMediaSort) =>
      link.navigate({ sort }, () => setOptimisticSort(sort)),
    onUsage: (usage: TMediaUsage) =>
      link.navigate({ usage }, () => setOptimisticUsage(usage)),
    pageTarget,
  };
};
