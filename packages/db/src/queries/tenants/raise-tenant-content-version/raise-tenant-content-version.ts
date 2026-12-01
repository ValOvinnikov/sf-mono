import type { TMaybeUndefined } from '@shinefold/config';
import { getDb } from '@shinefold/db/client';
import { tenants } from '@shinefold/db/schema/tenants';
import { eq, sql } from 'drizzle-orm';

export async function raiseTenantContentVersion(
  tenantId: string,
): Promise<TMaybeUndefined<number>> {
  const [row] = await getDb()
    .update(tenants)
    .set({ contentVersion: sql`${tenants.contentVersion} + 1` })
    .where(eq(tenants.id, tenantId))
    .returning({ contentVersion: tenants.contentVersion });

  return row?.contentVersion;
}
