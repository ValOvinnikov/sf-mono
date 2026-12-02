import { getDb } from '@shinefold/db/client';
import {
  CONTENT_ASSET_TRASH_REFUSAL,
  type TContentAssetTrashRefusalReason,
} from '@shinefold/db/constants';
import { KEPT_UPDATED_AT } from '@shinefold/db/queries/content-assets/content-asset-changes';
import {
  liveDocumentsUsingAsset,
  liveReferencesToAsset,
} from '@shinefold/db/queries/content-assets/content-asset-trash';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import { referringDocumentJoin } from '@shinefold/db/queries/content-documents/content-document-referrers';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { and, countDistinct, eq, notExists, sql } from 'drizzle-orm';

export type TContentAssetTrashRefusal =
  | { reason: typeof CONTENT_ASSET_TRASH_REFUSAL.IN_USE; useCount: number }
  | {
      reason: Exclude<
        TContentAssetTrashRefusalReason,
        typeof CONTENT_ASSET_TRASH_REFUSAL.IN_USE
      >;
    };

export async function moveContentAssetToTrash(
  tenantId: string,
  id: string,
  userId: string,
): Promise<TResult<undefined, TContentAssetTrashRefusal>> {
  const db = getDb();
  const moved = db.$with('moved_asset').as(
    db
      .update(contentAssets)
      .set({ deletedAt: new Date(), deletedBy: userId, ...KEPT_UPDATED_AT })
      .where(
        and(
          liveContentAssets(tenantId),
          eq(contentAssets.id, id),
          notExists(liveDocumentsUsingAsset(tenantId, id)),
        ),
      )
      .returning({ id: contentAssets.id }),
  );

  const [row] = await db
    .with(moved)
    .select({
      useCount: countDistinct(contentReferences.fromId),
      isMoved: sql<boolean>`exists (select 1 from ${moved})`.mapWith(Boolean),
    })
    .from(contentReferences)
    .innerJoin(contentDocuments, referringDocumentJoin)
    .where(liveReferencesToAsset(tenantId, id));

  if (row?.isMoved) return okResult(undefined);
  if (row?.useCount) {
    return errorResult({
      reason: CONTENT_ASSET_TRASH_REFUSAL.IN_USE,
      useCount: row.useCount,
    });
  }

  return errorResult({ reason: CONTENT_ASSET_TRASH_REFUSAL.NOT_FOUND });
}
