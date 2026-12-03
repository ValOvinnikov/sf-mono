'use client';

import { ListSearch } from '@platform/components/shared/list-search';
import { TENANTS_SEARCH_INPUT_ID } from '@platform/constants/tenant';
import type { TTenantsListQuery } from '@platform/utils/tenants-list-query/tenants-list-query';
import { useTenantsListNavigation } from '@platform/utils/use-tenants-list-navigation/use-tenants-list-navigation';
import { useTranslations } from 'next-intl';

export type TTenantsSearchProps = {
  listQuery: TTenantsListQuery;
};

export const TenantsSearch = ({ listQuery }: TTenantsSearchProps) => {
  const t = useTranslations('tenantsSearch');
  const { navigateInPlace } = useTenantsListNavigation(listQuery);

  return (
    <ListSearch
      inputId={TENANTS_SEARCH_INPUT_ID}
      label={t('label')}
      hint={t('hint')}
      search={listQuery.search}
      onSearch={(search) => navigateInPlace({ search })}
    />
  );
};
