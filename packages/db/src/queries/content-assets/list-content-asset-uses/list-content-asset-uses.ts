import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { liveReferencesToAsset } from '@shinefold/db/queries/content-assets/content-asset-trash';
import { referringDocumentJoin } from '@shinefold/db/queries/content-documents/content-document-referrers';
import {
  parseJsonText,
  titleByType,
} from '@shinefold/db/queries/content-documents/content-document-rows';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { asc, sql } from 'drizzle-orm';

export type TContentAssetUse = {
  id: string;
  type: string;
  language: TMaybeUndefined<string>;
  title: unknown;
  isUsedByPublishedCopy: boolean;
};

export async function listContentAssetUses(
  tenantId: string,
  assetId: string,
  titlePathByType: Record<string, string>,
): Promise<TContentAssetUse[]> {
  const rows = await getDb()
    .select({
      id: contentDocuments.id,
      type: contentDocuments.type,
      language: contentDocuments.language,
      title: titleByType(titlePathByType).mapWith(parseJsonText),
      isUsedByPublishedCopy:
        sql<boolean>`bool_or(${contentReferences.copy} = ${CONTENT_COPY.PUBLISHED})`.mapWith(
          Boolean,
        ),
    })
    .from(contentReferences)
    .innerJoin(contentDocuments, referringDocumentJoin)
    .where(liveReferencesToAsset(tenantId, assetId))
    .groupBy(contentDocuments.tenantId, contentDocuments.id)
    .orderBy(asc(contentDocuments.id));

  return rows.map(({ language, ...use }) => ({
    ...use,
    language: language ?? undefined,
  }));
}
