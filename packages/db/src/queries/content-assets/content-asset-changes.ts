import { getDb } from '@shinefold/db/client';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { raiseContentVersionWhere } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import { sql, type WithSubquery } from 'drizzle-orm';

// Overrides the column's `$onUpdate`: the share image and caches key on `updated_at`, so only a new file moves it.
export const KEPT_UPDATED_AT = { updatedAt: sql`${contentAssets.updatedAt}` };

// One statement, because `neon-http` has no transactions: the asset and the tenant's content version change together.
export function raiseContentVersionAfter(
  tenantId: string,
  changed: WithSubquery,
) {
  return getDb()
    .$with('raised_content_version')
    .as(
      raiseContentVersionWhere(tenantId, sql`exists (select from ${changed})`),
    );
}
