import type { TLocaleIsoCode, TMaybeUndefined } from '@shinefold/config';
import type { TTenant } from '@shinefold/db/schema/tenants';
import type { TRequestContext } from '@web/server/request-context/build-request-context/build-request-context';
import type { TNotFoundContext } from '@web/server/request-context/to-not-found-context/to-not-found-context';
import { isValidTenantId } from '@web/utils/is-tenant-shaped-path-segment';
import { cache } from 'react';

export type TRequestedRoute = {
  tenantId: TMaybeUndefined<string>;
  locale: string;
};

export type TRequestContextStore = {
  requestedRoute: Promise<TRequestedRoute>;
  recordRequestedRoute: (route: TRequestedRoute) => void;
  tenantRow?: Promise<TMaybeUndefined<TTenant>>;
  entry?: { tenantId: TMaybeUndefined<string>; locale: TLocaleIsoCode };
  context?: Promise<TRequestContext>;
  notFoundContext?: Promise<TNotFoundContext>;
};

export const getRequestContextStore = cache((): TRequestContextStore => {
  let recordRequestedRoute: (route: TRequestedRoute) => void = () => {};
  const requestedRoute = new Promise<TRequestedRoute>((resolve) => {
    recordRequestedRoute = resolve;
  });

  return { requestedRoute, recordRequestedRoute };
});

/** Outside a React render `cache` memoises nothing, so this answers `undefined` there rather than throwing. */
export const peekEnteredTenantId = (): TMaybeUndefined<string> => {
  const tenantId = getRequestContextStore().entry?.tenantId;
  return tenantId && isValidTenantId(tenantId) ? tenantId : undefined;
};
