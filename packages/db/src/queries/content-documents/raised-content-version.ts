import { getDb } from '@shinefold/db/client';
import { tenants } from '@shinefold/db/schema/tenants';
import { and, eq, type SQL, sql } from 'drizzle-orm';

export function raisedContentVersionCte(tenantId: string, hasChanged: SQL) {
  const db = getDb();

  return db.$with('raised_content_version').as(
    db
      .update(tenants)
      .set({ contentVersion: sql`${tenants.contentVersion} + 1` })
      .where(and(eq(tenants.id, tenantId), hasChanged))
      .returning({ id: tenants.id }),
  );
}
