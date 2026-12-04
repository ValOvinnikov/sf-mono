'use client';

import { useDataTableShellLoading } from '@platform/components/shared/data-table-shell/data-table-shell-loading-context';
import { SegmentedControl } from '@platform/components/shared/segmented-control';
import { SEGMENTED_LAYOUT } from '@platform/constants/segmented-control';
import {
  TENANT_VISIBILITY,
  type TTenantVisibility,
} from '@platform/constants/tenant';
import type { TTenantsListQuery } from '@platform/utils/tenants-list-query/tenants-list-query';
import { useTenantsListNavigation } from '@platform/utils/use-tenants-list-navigation/use-tenants-list-navigation';
import { useTranslations } from 'next-intl';
import { useOptimistic } from 'react';

import { archivedTenantsToggleVariants } from './archived-tenants-toggle-variants';

export type TArchivedTenantsToggleProps = {
  listQuery: TTenantsListQuery;
};

export const ArchivedTenantsToggle = ({
  listQuery,
}: TArchivedTenantsToggleProps) => {
  const t = useTranslations('archivedTenantsToggle');
  const { startTransition } = useDataTableShellLoading();
  const { navigate } = useTenantsListNavigation(listQuery, startTransition);
  const [value, setOptimisticValue] = useOptimistic<TTenantVisibility>(
    listQuery.shouldShowArchived
      ? TENANT_VISIBILITY.ALL
      : TENANT_VISIBILITY.ACTIVE,
  );
  const { root } = archivedTenantsToggleVariants();

  const handleChange = (next: TTenantVisibility) => {
    navigate({ shouldShowArchived: next === TENANT_VISIBILITY.ALL }, () =>
      setOptimisticValue(next),
    );
  };

  return (
    <div className={root()}>
      <SegmentedControl<TTenantVisibility>
        aria={{ label: t('ariaLabel') }}
        options={[
          { value: TENANT_VISIBILITY.ACTIVE, label: t('activeOption') },
          { value: TENANT_VISIBILITY.ALL, label: t('allOption') },
        ]}
        value={value}
        onChange={handleChange}
        layout={SEGMENTED_LAYOUT.STRIP}
      />
    </div>
  );
};
