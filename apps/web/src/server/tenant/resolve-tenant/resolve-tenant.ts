import {
  TENANT_CONFIG_REVALIDATE_SECONDS,
  type TMaybeJsonDates,
  type TMaybeNull,
  type TMaybeUndefined,
} from '@shinefold/config';
import {
  queries,
  TENANT_PROVISIONING_STATUS,
  TENANT_STATUS,
} from '@shinefold/db';
import { CONTENT_SOURCE } from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { reviveCachedTenant } from '@web/server/tenant/revive-cached-tenant/revive-cached-tenant';
import { isPlatformFallbackHost } from '@web/utils/is-platform-fallback-host';
import { isProductionEnvironment } from '@web/utils/is-production-environment';
import { TENANT_BY_HOST_CACHE_TAG } from '@web/utils/tenant-cache-tags';
import { unstable_cache } from 'next/cache';

export type TResolvedHost = { tenant: TTenant; isOwnHost: boolean };

/** Only production requires READY: local/dev rows predate `provisioningStatus`. */
const hasContentSource = ({
  contentSource,
  sanityProjectId,
  sanityDataset,
  sanityReadTokenEncrypted,
}: TTenant): boolean =>
  contentSource === CONTENT_SOURCE.POSTGRES ||
  Boolean(sanityProjectId && sanityDataset && sanityReadTokenEncrypted);

export const isTenantServable = (tenant: TTenant): boolean => {
  if (tenant.status === TENANT_STATUS.ARCHIVED) return false;
  if (!hasContentSource(tenant)) return false;

  if (!isProductionEnvironment()) return true;

  return tenant.provisioningStatus === TENANT_PROVISIONING_STATUS.READY;
};

const resolveSoleTenant = async (): Promise<TMaybeUndefined<TTenant>> => {
  const tenants = await queries.tenants.listTenants();
  if (tenants.length !== 1) return undefined;

  const [tenant] = tenants;
  return tenant && isTenantServable(tenant) ? tenant : undefined;
};

export const resolveServableHost = async (
  host: TMaybeNull<string>,
): Promise<TMaybeUndefined<TResolvedHost>> => {
  const tenant = host
    ? await queries.tenantDomains.getTenantByDomain(host)
    : undefined;
  if (tenant) {
    return isTenantServable(tenant) ? { tenant, isOwnHost: true } : undefined;
  }

  if (!isPlatformFallbackHost(host)) return undefined;

  const soleTenant = await resolveSoleTenant();
  return soleTenant && { tenant: soleTenant, isOwnHost: false };
};

class UnresolvedHostError extends Error {}

const resolveServableTenantOrThrow = async (
  host: TMaybeNull<string>,
): Promise<TMaybeJsonDates<TTenant>> => {
  const tenant = (await resolveServableHost(host))?.tenant;
  if (!tenant) throw new UnresolvedHostError();
  return tenant;
};

// A miss throws so `unstable_cache` never stores it: a host visited before its tenant is READY resolves the moment it is.
const getCachedTenantByHost = unstable_cache(
  resolveServableTenantOrThrow,
  [TENANT_BY_HOST_CACHE_TAG],
  {
    tags: [TENANT_BY_HOST_CACHE_TAG],
    revalidate: TENANT_CONFIG_REVALIDATE_SECONDS,
  },
);

export const resolveTenant = async (
  host: TMaybeNull<string>,
): Promise<TMaybeUndefined<TTenant>> => {
  try {
    return reviveCachedTenant(await getCachedTenantByHost(host));
  } catch (error) {
    if (error instanceof UnresolvedHostError) return undefined;
    throw error;
  }
};

export const resolveTenantById = async (
  tenantId: string,
): Promise<TMaybeUndefined<TTenant>> => {
  const tenant = await queries.tenants.getTenantById(tenantId);
  return tenant && isTenantServable(tenant) ? tenant : undefined;
};

export const resolveTenantId = async (
  host: TMaybeNull<string>,
): Promise<TMaybeUndefined<string>> => {
  const tenant = await resolveTenant(host);
  return tenant?.id;
};
