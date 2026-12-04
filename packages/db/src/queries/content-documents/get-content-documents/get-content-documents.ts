import { getDb } from '@shinefold/db/client';
import type { TContentCopy } from '@shinefold/db/constants';
import {
  contentDocumentEntryColumns,
  liveDocumentsWithCopy,
  type TContentDocumentEntry,
} from '@shinefold/db/queries/content-documents/content-document-copy';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, asc, inArray } from 'drizzle-orm';

export async function getContentDocuments(
  tenantId: string,
  ids: readonly string[],
  copy: TContentCopy,
): Promise<TContentDocumentEntry[]> {
  if (!hasArrayGotItems(ids)) {
    return [];
  }

  return getDb()
    .select(contentDocumentEntryColumns(copy))
    .from(contentDocuments)
    .where(
      and(
        liveDocumentsWithCopy(tenantId, copy),
        inArray(contentDocuments.id, [...ids]),
      ),
    )
    .orderBy(asc(contentDocuments.id));
}
