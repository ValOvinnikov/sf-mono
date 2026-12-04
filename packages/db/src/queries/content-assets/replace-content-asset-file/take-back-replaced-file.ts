import { getDb } from '@shinefold/db/client';
import { storedContentAssetBytes } from '@shinefold/db/queries/content-assets/sum-content-asset-storage-bytes';
import {
  contentAssets,
  type TContentAssetRow,
} from '@shinefold/db/schema/content-assets';
import { raisedContentVersionCte } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import { hasLength } from '@shinefold/utils/primitives';
import { and, eq, exists, gt } from 'drizzle-orm';

export const REPLACED_FILE_COLUMNS = {
  tenantId: contentAssets.tenantId,
  id: contentAssets.id,
  url: contentAssets.url,
  mediaType: contentAssets.mediaType,
  sizeBytes: contentAssets.sizeBytes,
  width: contentAssets.width,
  height: contentAssets.height,
  blurPlaceholder: contentAssets.blurPlaceholder,
  originalFilename: contentAssets.originalFilename,
  updatedAt: contentAssets.updatedAt,
};

export type TReplacedFile = Pick<
  TContentAssetRow,
  keyof typeof REPLACED_FILE_COLUMNS
>;

const TAKEN_BACK_ASSET_CTE = 'taken_back_asset';

// `neon-http` has no transactions, so a fresh total, which counts every racing replace and upload, takes the new file back when it exceeds the limit: two racing for the last space may both be refused, never both kept.
export async function takeBackReplacedFile(
  { tenantId, id, ...previousFile }: TReplacedFile,
  newUrl: string,
  storageLimitBytes: number,
): Promise<boolean> {
  const db = getDb();
  const takenBack = db.$with(TAKEN_BACK_ASSET_CTE).as(
    db
      .update(contentAssets)
      .set(previousFile)
      .where(
        and(
          eq(contentAssets.tenantId, tenantId),
          eq(contentAssets.id, id),
          eq(contentAssets.url, newUrl),
          gt(storedContentAssetBytes(tenantId), storageLimitBytes),
        ),
      )
      .returning({ id: contentAssets.id }),
  );
  const raisedVersion = raisedContentVersionCte(
    tenantId,
    exists(db.select({ id: takenBack.id }).from(takenBack)),
  );

  const rows = await db
    .with(takenBack, raisedVersion)
    .select({ id: takenBack.id })
    .from(takenBack);

  return hasLength(rows);
}
