import { contentAssets } from '@shinefold/db/schema/content-assets';
import { and, eq, isNull } from 'drizzle-orm';

export function liveContentAssets(tenantId: string) {
  return and(
    eq(contentAssets.tenantId, tenantId),
    isNull(contentAssets.deletedAt),
  );
}
