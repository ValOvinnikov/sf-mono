'use client';

import { useDataTableShellLoading } from '@platform/components/shared/data-table-shell/data-table-shell-loading-context';
import { ListSearch } from '@platform/components/shared/list-search';
import { SegmentedControl } from '@platform/components/shared/segmented-control';
import { CONTENT_LIST_SEARCH_INPUT_ID } from '@platform/constants/content-list';
import {
  MODULE_USAGE,
  type TModuleUsage,
} from '@platform/constants/module-list';
import { SEGMENTED_LAYOUT } from '@platform/constants/segmented-control';
import {
  moduleListHref,
  type TModuleListQuery,
} from '@platform/utils/module-list-query/module-list-query';
import { useListNavigation } from '@platform/utils/use-list-navigation/use-list-navigation';
import { useTranslations } from 'next-intl';
import { useOptimistic } from 'react';
import { values } from 'remeda';

import { moduleListToolbarVariants } from './module-list-toolbar-variants';

type TModuleListToolbarProps = {
  query: TModuleListQuery;
  counts: Record<TModuleUsage, number>;
  listPath: string;
};

export const ModuleListToolbar = ({
  query,
  counts,
  listPath,
}: TModuleListToolbarProps) => {
  const t = useTranslations('moduleList');
  const tList = useTranslations('contentList');
  const { startTransition } = useDataTableShellLoading();
  const { navigate, navigateInPlace } = useListNavigation(
    query,
    (next) => moduleListHref(listPath, next),
    startTransition,
  );
  const [usage, setOptimisticUsage] = useOptimistic(query.usage);

  return (
    <>
      <ListSearch
        inputId={CONTENT_LIST_SEARCH_INPUT_ID}
        label={tList('searchLabel')}
        placeholder={tList('searchPlaceholder')}
        search={query.search}
        onSearch={(search) => navigateInPlace({ search })}
      />
      <div className={moduleListToolbarVariants()}>
        <SegmentedControl<TModuleUsage>
          aria={{ label: t('columnUsedOn') }}
          options={values(MODULE_USAGE).map((value) => ({
            value,
            label: t(`usage.${value}`, { count: counts[value] }),
          }))}
          value={usage}
          onChange={(next) =>
            navigate({ usage: next }, () => setOptimisticUsage(next))
          }
          layout={SEGMENTED_LAYOUT.STRIP}
        />
      </div>
    </>
  );
};
