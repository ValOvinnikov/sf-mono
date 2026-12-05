import type { TContentListStatus } from '@platform/constants/content-list';
import { contentStatusFilter } from '@platform/utils/content-list-query/content-list-query';
import type { TLooseTranslator } from '@platform/utils/loose-translator/loose-translator';

import type { TContentListFilter } from './content-list-filter';

export const toContentStatusFilter = <TValue extends TContentListStatus>(
  tList: TLooseTranslator,
  statuses: readonly TValue[],
  value: TValue,
  counts: Readonly<Record<TValue, number>>,
): TContentListFilter<TValue> => ({
  ...contentStatusFilter,
  label: tList('columnStatus'),
  value,
  options: statuses.map((status) => ({
    value: status,
    label: tList(`status.${status}`, { count: counts[status] }),
  })),
});
