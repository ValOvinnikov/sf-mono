import { getDb } from '@shinefold/db/client';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq } from 'drizzle-orm';

export async function deleteContentAsset(
  tenantId: string,
  id: string,
): Promise<boolean> {
  const deleted = await getDb()
    .delete(contentAssets)
    .where(and(eq(contentAssets.tenantId, tenantId), eq(contentAssets.id, id)))
    .returning({ id: contentAssets.id });

  return hasArrayGotItems(deleted);
}
