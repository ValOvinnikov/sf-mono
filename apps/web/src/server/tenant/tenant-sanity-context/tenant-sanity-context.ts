import type { TMaybeUndefined } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { CONTENT_SOURCE } from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import {
  getPlatformSanityContext,
  type TTenantContentContext,
} from '@shinefold/service';
import { toHostTenantContentContext } from '@web/server/content-store/to-host-tenant-content-context/to-host-tenant-content-context';
import { toTenantContentContext } from '@web/server/content-store/to-tenant-content-context/to-tenant-content-context';
import {
  isRequestHostPlatformFallback,
  resolveRequestTenant,
} from '@web/server/tenant/request-tenant/request-tenant';
import { isTenantActive } from '@web/server/tenant/write-gate/write-gate';
import { cache } from 'react';

export type THostTenantSanityContext =
  | { isResolvable: true; tenant: TTenantContentContext }
  | { isResolvable: false };

/** For routes `proxy.ts` excludes, which never get `x-tenant-id`; when unresolvable, render no content rather than the platform's own project. */
export const getHostTenantSanityContext = cache(
  async (): Promise<THostTenantSanityContext> => {
    const resolvedTenant = await resolveRequestTenant();
    const tenant =
      resolvedTenant && (await toHostTenantContentContext(resolvedTenant));
    if (tenant) {
      return { isResolvable: true, tenant };
    }

    if (!(await isRequestHostPlatformFallback())) {
      return { isResolvable: false };
    }
    return { isResolvable: true, tenant: getPlatformSanityContext() };
  },
);

export type TTenantSanityWriteContext = {
  tenant: TMaybeUndefined<TTenantContentContext>;
  tenantId: TMaybeUndefined<string>;
  isActive: boolean;
};

export type THostTenantSanityWriteContext =
  | ({ isResolvable: true } & TTenantSanityWriteContext)
  | { isResolvable: false };

export const toTenantSanityWriteContext = (
  tenant: TTenant,
): TTenantSanityWriteContext => ({
  tenant:
    tenant.contentSource === CONTENT_SOURCE.POSTGRES
      ? toTenantContentContext(tenant, false)
      : queries.tenants.toTenantSanityWriteCredentials(tenant),
  tenantId: tenant.id,
  isActive: isTenantActive(tenant),
});

export const getHostTenantSanityWriteContext = cache(
  async (): Promise<THostTenantSanityWriteContext> => {
    const resolvedTenant = await resolveRequestTenant();

    if (!resolvedTenant) {
      if (!(await isRequestHostPlatformFallback())) {
        return { isResolvable: false };
      }
      return {
        isResolvable: true,
        tenant: undefined,
        tenantId: undefined,
        isActive: true,
      };
    }

    return {
      isResolvable: true,
      ...toTenantSanityWriteContext(resolvedTenant),
    };
  },
);
