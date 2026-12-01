import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { liveDocumentsWithCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { and, asc, eq, isNull, or } from 'drizzle-orm';

function referencesReadFromCopy(copy: TContentCopy) {
  const publishedReferences = eq(
    contentReferences.copy,
    CONTENT_COPY.PUBLISHED,
  );

  return copy === CONTENT_COPY.PUBLISHED
    ? publishedReferences
    : or(
        eq(contentReferences.copy, CONTENT_COPY.DRAFT),
        and(publishedReferences, isNull(contentDocuments.draft)),
      );
}

export async function listContentDocumentReferrers(
  tenantId: string,
  id: string,
  copy: TContentCopy,
  type?: string,
): Promise<string[]> {
  const rows = await getDb()
    .selectDistinct({ id: contentReferences.fromId })
    .from(contentReferences)
    .innerJoin(
      contentDocuments,
      and(
        eq(contentDocuments.tenantId, contentReferences.tenantId),
        eq(contentDocuments.id, contentReferences.fromId),
      ),
    )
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
