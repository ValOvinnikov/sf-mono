import { HTTP_STATUS, type TMaybeUndefined } from '@shinefold/config';
import { queries } from '@shinefold/db';
import {
  hasLength,
  isPlainObject,
  isString,
} from '@shinefold/utils/primitives';
import {
  SECRET_MISSING_MESSAGE,
  SECRET_REFUSED_MESSAGE,
} from '@web/constants/revalidate';
import { REVALIDATE_SITE_CONFIG_LOG } from '@web/constants/revalidate-site-config';
import { isBearerSecretMatch } from '@web/server/bearer-secret/is-bearer-secret-match/is-bearer-secret-match';
import { purgeDerivedPaths } from '@web/server/revalidate/purge-derived-paths/purge-derived-paths';
import { resolveTenantSitePaths } from '@web/server/revalidate/resolve-tenant-site-paths/resolve-tenant-site-paths';
import { expireProxyTenantCache } from '@web/server/tenant/proxy-tenant-cache/proxy-tenant-cache';
import { env } from '@web/utils/env/env';
import { logger } from '@web/utils/logger/logger';
import {
  buildSettingsFeaturesCacheTag,
  buildSiteConfigCacheTag,
  buildTenantPlanCacheTag,
  STRIPE_CATALOGUE_CACHE_TAG,
  TENANT_BY_HOST_CACHE_TAG,
} from '@web/utils/tenant-cache-tags';
import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

// `revalidateTag` requires the Node.js runtime (it isn't supported on Edge).
export const runtime = 'nodejs';

const buildTagsForTenant = (tenantId: string): string[] => [
  buildSiteConfigCacheTag(tenantId),
  buildSettingsFeaturesCacheTag(tenantId),
  buildTenantPlanCacheTag(tenantId),
];

const parseTenantId = async (
  request: Request,
): Promise<TMaybeUndefined<string>> => {
  try {
    const body: unknown = await request.json();
    if (!isPlainObject(body)) {
      return undefined;
    }
    const tenantId = body['tenantId'];
    return isString(tenantId) && hasLength(tenantId) ? tenantId : undefined;
  } catch {
    return undefined;
  }
};

const resolveTenantIdsToRevalidate = async (
  requestedTenantId: TMaybeUndefined<string>,
): Promise<string[]> => {
  if (requestedTenantId) return [requestedTenantId];

  const tenants = await queries.tenants.listTenants();
  return tenants.map((tenant) => tenant.id);
};

export async function POST(request: Request): Promise<NextResponse> {
  const secret = env.SITE_CONFIG_REVALIDATE_SECRET;
  if (!secret) {
    logger.error(REVALIDATE_SITE_CONFIG_LOG.SECRET_MISSING);
    return NextResponse.json(
      { message: SECRET_MISSING_MESSAGE },
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR },
    );
  }

  if (!isBearerSecretMatch(request, secret)) {
    return NextResponse.json(
      { message: SECRET_REFUSED_MESSAGE },
      { status: HTTP_STATUS.UNAUTHORIZED },
    );
  }

  const requestedTenantId = await parseTenantId(request);
  const tenantIds = await resolveTenantIdsToRevalidate(requestedTenantId);
  const revalidatedTags = [
    ...tenantIds.flatMap(buildTagsForTenant),
    TENANT_BY_HOST_CACHE_TAG,
    STRIPE_CATALOGUE_CACHE_TAG,
  ];

  for (const tag of revalidatedTags) {
    revalidateTag(tag, { expire: 0 });
  }

  purgeDerivedPaths(await resolveTenantSitePaths(requestedTenantId), {
    tenantId: requestedTenantId,
  });

  try {
    await expireProxyTenantCache(tenantIds);
  } catch (error) {
    logger.error(REVALIDATE_SITE_CONFIG_LOG.PROXY_TENANT_CACHE_EXPIRE_FAILED, {
      tenantId: requestedTenantId,
      error,
    });
    return NextResponse.json(
      { message: 'Proxy tenant cache could not be expired.' },
      { status: HTTP_STATUS.INTERNAL_SERVER_ERROR },
    );
  }

  return NextResponse.json(
    { revalidated: revalidatedTags, pathPurged: true },
    { status: HTTP_STATUS.OK },
  );
}
