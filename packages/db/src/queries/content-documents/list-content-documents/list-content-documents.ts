import { getDb } from '@shinefold/db/client';
import type { TContentCopy } from '@shinefold/db/constants';
import {
  contentDocumentEntryColumns,
  liveDocumentsWithCopy,
  type TContentDocumentEntry,
} from '@shinefold/db/queries/content-documents/content-document-copy';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, asc, eq } from 'drizzle-orm';

export async function listContentDocuments(
  tenantId: string,
  copy: TContentCopy,
  type?: string,
): Promise<TContentDocumentEntry[]> {
  return getDb()
    .select(contentDocumentEntryColumns(copy))
    .from(contentDocuments)
    .where(
      and(
        liveDocumentsWithCopy(tenantId, copy),
        type ? eq(contentDocuments.type, type) : undefined,
      ),
    )
    .orderBy(asc(contentDocuments.id));
}
