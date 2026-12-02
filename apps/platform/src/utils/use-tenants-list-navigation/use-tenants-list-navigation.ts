import { adminRoutes } from '@platform/utils/routes/routes';
import type { TTenantsListQuery } from '@platform/utils/tenants-list-query/tenants-list-query';
import { useListNavigation } from '@platform/utils/use-list-navigation/use-list-navigation';

export const useTenantsListNavigation = (listQuery: TTenantsListQuery) =>
  useListNavigation(listQuery, adminRoutes.tenants);
