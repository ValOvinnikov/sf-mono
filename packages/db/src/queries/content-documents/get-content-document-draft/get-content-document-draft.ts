import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import {
  contentDocumentEntryColumns,
  liveDocumentsWithCopy,
  type TContentDocumentEntry,
} from '@shinefold/db/queries/content-documents/content-document-copy';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, eq, isNotNull } from 'drizzle-orm';

export async function getContentDocumentDraft(
  tenantId: string,
  id: string,
): Promise<TMaybeUndefined<TContentDocumentEntry>> {
  const [entry] = await getDb()
    .select(contentDocumentEntryColumns(CONTENT_COPY.DRAFT))
    .from(contentDocuments)
    .where(
      and(
        liveDocumentsWithCopy(tenantId, CONTENT_COPY.DRAFT),
        eq(contentDocuments.id, id),
        isNotNull(contentDocuments.draft),
      ),
    );
  return entry;
}
