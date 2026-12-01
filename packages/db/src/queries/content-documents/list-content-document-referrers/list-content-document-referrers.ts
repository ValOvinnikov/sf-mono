import { getDb } from '@shinefold/db/client';
import { type TContentCopy } from '@shinefold/db/constants';
import { liveDocumentsWithCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  referencesReadFromCopy,
  referringDocumentJoin,
} from '@shinefold/db/queries/content-documents/content-document-referrers';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { and, asc, eq } from 'drizzle-orm';

export async function listContentDocumentReferrers(
  tenantId: string,
  id: string,
  copy: TContentCopy,
  type?: string,
): Promise<string[]> {
  const rows = await getDb()
    .selectDistinct({ id: contentReferences.fromId })
    .from(contentReferences)
    .innerJoin(contentDocuments, referringDocumentJoin)
    .where(
      and(
        liveDocumentsWithCopy(tenantId, copy),
        eq(contentReferences.toId, id),
        referencesReadFromCopy(copy),
        type ? eq(contentDocuments.type, type) : undefined,
      ),
    )
    .orderBy(asc(contentReferences.fromId));

  return rows.map(({ id: referrerId }) => referrerId);
}
