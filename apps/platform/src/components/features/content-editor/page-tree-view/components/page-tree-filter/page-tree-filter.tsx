'use client';

import { SegmentedControl } from '@platform/components/shared/segmented-control';
import {
  PAGE_TREE_FILTER_STATUSES,
  type TPageTreeFilterStatus,
} from '@platform/constants/content-list';
import { SEGMENTED_LAYOUT } from '@platform/constants/segmented-control';
import {
  contentStatusFilter,
  listHref,
  type TListLocation,
} from '@platform/utils/content-list-query/content-list-query';
import { useListNavigation } from '@platform/utils/use-list-navigation/use-list-navigation';
import {
  LOCALE_BCP47_TAGS,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { useTranslations } from 'next-intl';
import { useOptimistic } from 'react';

type TPageTreeFilterLocation = TListLocation & { filter: string };

export type TPageTreeFilter = {
  status: TPageTreeFilterStatus;
  counts: Record<TPageTreeFilterStatus, number>;
  language: TLocaleIsoCode;
};

export type TPageTreeFilterProps = {
  filter: TPageTreeFilter;
  listPath: string;
};

export const PageTreeFilter = ({
  filter: { status, counts, language },
  listPath,
}: TPageTreeFilterProps) => {
  const t = useTranslations('contentList');
  const { navigate } = useListNavigation<TPageTreeFilterLocation>(
    { filter: status, search: '', language: LOCALE_BCP47_TAGS[language] },
    (next) => listHref(listPath, contentStatusFilter, next),
  );
  const [value, setOptimisticValue] = useOptimistic(status);

  return (
    <SegmentedControl<TPageTreeFilterStatus>
      aria={{ label: t('columnStatus') }}
      options={PAGE_TREE_FILTER_STATUSES.map((option) => ({
        value: option,
        label: t(`status.${option}`, { count: counts[option] }),
      }))}
      value={value}
      onChange={(next) =>
        navigate({ filter: next }, () => setOptimisticValue(next))
      }
      layout={SEGMENTED_LAYOUT.STRIP}
    />
  );
};
