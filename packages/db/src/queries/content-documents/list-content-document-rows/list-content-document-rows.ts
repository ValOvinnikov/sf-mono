import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { liveDocumentsWithCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  contentDocumentRowColumns,
  currentCopyJsonAt,
  type TContentDocumentListRow,
  toContentDocumentListRow,
} from '@shinefold/db/queries/content-documents/content-document-rows';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, asc, inArray, type SQL, sql } from 'drizzle-orm';
import { entries, isEmpty, keys } from 'remeda';

function titleByType(titlePathByType: Record<string, string>): SQL {
  const titleCases = entries(titlePathByType).map(
    ([type, titlePath]) =>
      sql`when ${type} then ${currentCopyJsonAt(titlePath)}`,
  );

  return sql`case ${contentDocuments.type} ${sql.join(titleCases, sql` `)} end`;
}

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
