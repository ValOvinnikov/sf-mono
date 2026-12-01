import { getDb } from '@shinefold/db/client';
import type { TContentSource } from '@shinefold/db/constants';
import { tenants } from '@shinefold/db/schema/tenants';
import { eq } from 'drizzle-orm';

export async function setTenantContentSource(
  tenantId: string,
  contentSource: TContentSource,
): Promise<void> {
  await getDb()
    .update(tenants)
    .set({ contentSource })
    .where(eq(tenants.id, tenantId));
}
