import type { TMaybeUndefined } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { isTenantStoreContext, type TStoreAssetRow } from '@shinefold/service';
import { toTenantContentContext } from '@web/server/content-store/to-tenant-content-context/to-tenant-content-context';
import { resolveRequestTenant } from '@web/server/tenant/request-tenant/request-tenant';

export const findHostStoreAsset = async (
  assetId: string,
): Promise<TMaybeUndefined<TStoreAssetRow>> => {
  const tenant = await resolveRequestTenant();
  const store =
    tenant && (await queries.tenants.getTenantContentStore(tenant.id));
  const context =
    tenant && store && toTenantContentContext({ ...tenant, ...store }, false);
  if (!context || !isTenantStoreContext(context)) return undefined;

  const { assets } = await context.documentSource.load(false);
  return assets.find(({ id }) => id === assetId);
};
