import type { TMaybeUndefined } from '@shinefold/config';
import type { TLogContext } from '@shinefold/insight';

export const withTenant = (
  tenantId: TMaybeUndefined<string>,
  context?: TLogContext,
): TMaybeUndefined<TLogContext> => {
  const resolvedTenantId = context?.tenantId ?? tenantId;
  return resolvedTenantId
    ? { ...context, tenantId: resolvedTenantId }
    : context;
};
