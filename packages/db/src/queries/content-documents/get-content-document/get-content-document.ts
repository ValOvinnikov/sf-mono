import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import type { TContentCopy } from '@shinefold/db/constants';
import {
  contentDocumentEntryColumns,
  liveDocumentsWithCopy,
  type TContentDocumentEntry,
} from '@shinefold/db/queries/content-documents/content-document-copy';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, eq } from 'drizzle-orm';

export async function getContentDocument(
  tenantId: string,
  id: string,
  copy: TContentCopy,
): Promise<TMaybeUndefined<TContentDocumentEntry>> {
  const [entry] = await getDb()
    .select(contentDocumentEntryColumns(copy))
    .from(contentDocuments)
    .where(
      and(liveDocumentsWithCopy(tenantId, copy), eq(contentDocuments.id, id)),
    );

  return entry;
}
