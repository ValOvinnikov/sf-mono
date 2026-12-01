import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { liveDocumentsWithCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  contentDocumentRowColumns,
  type TContentDocumentListRow,
  titleByType,
  toContentDocumentListRow,
} from '@shinefold/db/queries/content-documents/content-document-rows';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, asc, inArray } from 'drizzle-orm';
import { isEmpty, keys } from 'remeda';

export async function listContentDocumentRows(
  tenantId: string,
  titlePathByType: Record<string, string>,
): Promise<TContentDocumentListRow[]> {
  if (isEmpty(titlePathByType)) {
    return [];
  }

  const rows = await getDb()
    .select(contentDocumentRowColumns(tenantId, titleByType(titlePathByType)))
    .from(contentDocuments)
    .where(
      and(
        liveDocumentsWithCopy(tenantId, CONTENT_COPY.DRAFT),
        inArray(contentDocuments.type, keys(titlePathByType)),
      ),
    )
    .orderBy(asc(contentDocuments.id));

  return rows.map(toContentDocumentListRow);
}
