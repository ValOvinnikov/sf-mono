import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { publishedCopyColumns } from '@shinefold/db/queries/content-documents/content-document-copy';
import { insertWrittenReferences } from '@shinefold/db/queries/content-documents/content-document-references';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

export async function createContentDocumentIfMissing(
  tenantId: string,
  document: TContentDocument,
): Promise<boolean> {
  const db = getDb();
  const written = db.$with('written').as(
    db
      .insert(contentDocuments)
      .values({ tenantId, ...publishedCopyColumns(document) })
      .onConflictDoNothing()
      .returning({
        tenantId: contentDocuments.tenantId,
        id: contentDocuments.id,
      }),
  );
  const references = db
    .$with('references')
    .as(insertWrittenReferences(written, document, CONTENT_COPY.PUBLISHED));

  const inserted = await db
    .with(written, references)
    .select({ id: written.id })
    .from(written);

  return hasArrayGotItems(inserted);
}
