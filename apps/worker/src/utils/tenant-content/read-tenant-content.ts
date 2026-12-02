import type { TMaybeUndefined } from '@shinefold/config/types';
import {
  getTenantById,
  type TTenantSanityCredentials,
  toTenantSanityCredentials,
} from '@shinefold/db/queries/tenants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';

export type TTenantContentReaders<T> = {
  fromStore: (tenant: TTenant) => Promise<TMaybeUndefined<T>>;
  fromSanity: (
    credentials: TTenantSanityCredentials,
  ) => Promise<TMaybeUndefined<T>>;
};

export async function readTenantContent<T>(
  tenantId: string,
  { fromStore, fromSanity }: TTenantContentReaders<T>,
): Promise<TMaybeUndefined<T>> {
  const tenant = await getTenantById(tenantId, { includeArchived: true });
  if (!tenant) return undefined;
  if (isPostgresContentSource(tenant.contentSource)) return fromStore(tenant);

  const credentials = toTenantSanityCredentials(tenant);
  return credentials && fromSanity(credentials);
}
