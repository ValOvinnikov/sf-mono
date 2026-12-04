import { adminRoutes } from '@platform/utils/routes/routes';
import type { TTenantsListQuery } from '@platform/utils/tenants-list-query/tenants-list-query';
import { useListNavigation } from '@platform/utils/use-list-navigation/use-list-navigation';
import type { TransitionStartFunction } from 'react';

export const useTenantsListNavigation = (
  listQuery: TTenantsListQuery,
  startTransition?: TransitionStartFunction,
) => useListNavigation(listQuery, adminRoutes.tenants, startTransition);
