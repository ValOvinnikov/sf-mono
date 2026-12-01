import { getDb } from '@shinefold/db/client';
import type { TContentCopy } from '@shinefold/db/constants';
import {
  contentDocumentEntryColumns,
  liveDocumentsWithCopy,
  type TContentDocumentEntry,
} from '@shinefold/db/queries/content-documents/content-document-copy';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { asc } from 'drizzle-orm';

export async function listContentDocuments(
  tenantId: string,
  copy: TContentCopy,
): Promise<TContentDocumentEntry[]> {
  return getDb()
    .select(contentDocumentEntryColumns(copy))
    .from(contentDocuments)
    .where(liveDocumentsWithCopy(tenantId, copy))
    .orderBy(asc(contentDocuments.id));
}
