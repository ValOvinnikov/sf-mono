import { getDb } from '@shinefold/db/client';
import { referringDocumentJoin } from '@shinefold/db/queries/content-documents/content-document-referrers';
import { contentAssets } from '@shinefold/db/schema/content-assets';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { type AnyColumn, and, eq, isNotNull, isNull } from 'drizzle-orm';

export function trashedContentAssets(tenantId: string) {
  return and(
    eq(contentAssets.tenantId, tenantId),
    isNotNull(contentAssets.deletedAt),
  );
}

export function liveReferencesToAsset(
  tenantId: string,
  assetId: string | AnyColumn,
) {
  return and(
    eq(contentReferences.tenantId, tenantId),
    eq(contentReferences.toId, assetId),
    isNull(contentDocuments.deletedAt),
  );
}

export function liveDocumentsUsingAsset(
  tenantId: string,
  assetId: string | AnyColumn,
) {
  return getDb()
    .select({ fromId: contentReferences.fromId })
    .from(contentReferences)
    .innerJoin(contentDocuments, referringDocumentJoin)
    .where(liveReferencesToAsset(tenantId, assetId));
}
