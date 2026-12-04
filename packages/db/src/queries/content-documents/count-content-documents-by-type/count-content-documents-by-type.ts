import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { liveDocumentsWithCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, count, inArray } from 'drizzle-orm';
import { isEmpty, mapToObj } from 'remeda';

export async function countContentDocumentsByType(
  tenantId: string,
  types: readonly string[],
): Promise<Partial<Record<string, number>>> {
  if (isEmpty(types)) {
    return {};
  }

  const rows = await getDb()
    .select({ type: contentDocuments.type, total: count() })
    .from(contentDocuments)
    .where(
      and(
        liveDocumentsWithCopy(tenantId, CONTENT_COPY.DRAFT),
        inArray(contentDocuments.type, [...types]),
      ),
    )
    .groupBy(contentDocuments.type);

  return mapToObj(rows, ({ type, total }) => [type, total]);
}
