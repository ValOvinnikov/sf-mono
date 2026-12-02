import { getDb } from '@shinefold/db/client';
import { tenants } from '@shinefold/db/schema/tenants';
import { and, eq, type SQL, sql } from 'drizzle-orm';

export function raiseContentVersionWhen(tenantId: string, condition: SQL) {
  return getDb()
    .update(tenants)
    .set({ contentVersion: sql`${tenants.contentVersion} + 1` })
    .where(and(eq(tenants.id, tenantId), condition))
    .returning({ id: tenants.id });
}
