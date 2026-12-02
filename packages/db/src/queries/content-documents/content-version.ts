import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { tenants } from '@shinefold/db/schema/tenants';
import { isUndefined } from '@shinefold/utils/primitives';
import { and, eq, type SQL, sql } from 'drizzle-orm';

export function raiseContentVersionWhere(tenantId: string, condition: SQL) {
  return getDb()
    .update(tenants)
    .set({ contentVersion: sql`${tenants.contentVersion} + 1` })
    .where(and(eq(tenants.id, tenantId), condition))
    .returning({ contentVersion: tenants.contentVersion });
}

export function raisedContentVersionCtes(
  tenantId: TMaybeUndefined<string>,
  condition: SQL,
) {
  if (isUndefined(tenantId)) return [];

  return [
    getDb()
      .$with('raised_content_version')
      .as(raiseContentVersionWhere(tenantId, condition)),
  ];
}
