import type { TMaybeUndefined } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { CONTENT_SOURCE } from '@shinefold/db/constants';
import type { TStoreAssetRow } from '@shinefold/service';
import { createStoreDocumentSource } from '@web/server/content-store/store-document-source/store-document-source';
import { resolveRequestTenant } from '@web/server/tenant/request-tenant/request-tenant';

export const findHostStoreAsset = async (
  assetId: string,
): Promise<TMaybeUndefined<TStoreAssetRow>> => {
  const tenant = await resolveRequestTenant();
  if (!tenant) return undefined;

  const store = await queries.tenants.getTenantContentStore(tenant.id);
  if (store?.contentSource !== CONTENT_SOURCE.POSTGRES) return undefined;

  const { assets } = await createStoreDocumentSource(
    tenant.id,
    store.contentVersion,
  ).load(false);
  return assets.find(({ id }) => id === assetId);
};
