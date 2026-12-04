import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { liveDocumentsWithCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, eq, sql } from 'drizzle-orm';

export async function contentDraftMatchesPublished(
  tenantId: string,
  id: string,
): Promise<boolean> {
  const [row] = await getDb()
    .select({
      isMatching:
        sql`${contentDocuments.draft} = ${contentDocuments.published}`.mapWith(
          Boolean,
        ),
    })
    .from(contentDocuments)
    .where(
      and(
        liveDocumentsWithCopy(tenantId, CONTENT_COPY.PUBLISHED),
        eq(contentDocuments.id, id),
      ),
    );

  return row?.isMatching ?? false;
}
