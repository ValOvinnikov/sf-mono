import { ERROR_CODE, type TErrorCode } from '@shinefold/config/constants';
import { getDb } from '@shinefold/db/client';
import { ROW_LOCK } from '@shinefold/db/constants';
import { CHANGED_ASSET_CTE } from '@shinefold/db/queries/content-assets/content-asset-changes';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import type { TContentAssetUpload } from '@shinefold/db/queries/content-assets/record-content-asset';
import { storedContentAssetBytes } from '@shinefold/db/queries/content-assets/sum-content-asset-storage-bytes';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { raisedContentVersionCte } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { and, eq, exists, sql } from 'drizzle-orm';

import {
  REPLACED_FILE_COLUMNS,
  takeBackReplacedFile,
} from './take-back-replaced-file';

export type TContentAssetFile = Omit<TContentAssetUpload, 'createdBy'>;

const PREVIOUS_ASSET_CTE = 'previous_asset';

// The locked row is read inside the UPDATE so that two overlapping replaces each return the URL they overwrote, never the same one.
export async function replaceContentAssetFile(
  tenantId: string,
  id: string,
  file: TContentAssetFile,
  storageLimitBytes: number,
): Promise<TResult<string, TErrorCode>> {
  const db = getDb();
  const previous = db.$with(PREVIOUS_ASSET_CTE).as(
    db
      .select(REPLACED_FILE_COLUMNS)
      .from(contentAssets)
      .where(and(liveContentAssets(tenantId), eq(contentAssets.id, id)))
      .for(ROW_LOCK.UPDATE),
  );
  const changed = db.$with(CHANGED_ASSET_CTE).as(
    db
      .update(contentAssets)
      .set({ ...file, updatedAt: new Date() })
      .from(previous)
      .where(
        and(
          eq(contentAssets.tenantId, previous.tenantId),
          eq(contentAssets.id, previous.id),
          sql`(${storedContentAssetBytes(tenantId, id)}) + ${file.sizeBytes} <= ${storageLimitBytes}`,
        ),
      )
      .returning({ id: contentAssets.id }),
  );
  const raisedVersion = raisedContentVersionCte(
    tenantId,
    exists(db.select({ id: changed.id }).from(changed)),
  );

  const [row] = await db
    .with(previous, changed, raisedVersion)
    .select({
      tenantId: previous.tenantId,
      id: previous.id,
      url: previous.url,
      mediaType: previous.mediaType,
      sizeBytes: previous.sizeBytes,
      width: previous.width,
      height: previous.height,
      blurPlaceholder: previous.blurPlaceholder,
      originalFilename: previous.originalFilename,
      updatedAt: previous.updatedAt,
      replacedId: changed.id,
    })
    .from(previous)
    .leftJoin(changed, eq(changed.id, previous.id));

  if (!row) return errorResult(ERROR_CODE.DB_NOT_FOUND);
  const { replacedId, ...previousFile } = row;
  if (!replacedId) return errorResult(ERROR_CODE.DB_STORAGE_LIMIT_EXCEEDED);
  if (await takeBackReplacedFile(previousFile, file.url, storageLimitBytes)) {
    return errorResult(ERROR_CODE.DB_STORAGE_LIMIT_EXCEEDED);
  }

  return okResult(previousFile.url);
}
