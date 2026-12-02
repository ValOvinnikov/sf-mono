import type { TMaybeUndefined } from '@shinefold/config';
import { getDb } from '@shinefold/db/client';
import type { TContentSource } from '@shinefold/db/constants';
import { tenants } from '@shinefold/db/schema/tenants';
import { eq } from 'drizzle-orm';

export type TTenantContentStore = {
  contentSource: TContentSource;
  contentVersion: number;
};

export async function getTenantContentStore(
  tenantId: string,
): Promise<TMaybeUndefined<TTenantContentStore>> {
  const [row] = await getDb()
    .select({
      contentSource: tenants.contentSource,
      contentVersion: tenants.contentVersion,
    })
    .from(tenants)
    .where(eq(tenants.id, tenantId));

  return row;
}
