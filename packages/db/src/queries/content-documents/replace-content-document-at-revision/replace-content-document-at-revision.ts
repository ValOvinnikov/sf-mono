import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { publishedCopyColumns } from '@shinefold/db/queries/content-documents/content-document-copy';
import { liveDocumentAtRevision } from '@shinefold/db/queries/content-documents/content-document-last-save';
import { writtenDocumentColumns } from '@shinefold/db/queries/content-documents/content-document-reference-ctes';
import { writeContentDocumentWithReferences } from '@shinefold/db/queries/content-documents/content-document-references';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { isUndefined } from '@shinefold/utils/primitives';
import { sql } from 'drizzle-orm';

export async function replaceContentDocumentAtRevision(
  tenantId: string,
  document: TContentDocument,
  revision: number,
): Promise<boolean> {
  const published = publishedCopyColumns(document);

  const written = await writeContentDocumentWithReferences(
    getDb()
      .update(contentDocuments)
      .set({
        ...published,
        revision: sql`${contentDocuments.revision} + 1`,
        updatedAt: published.publishedAt,
      })
      .where(liveDocumentAtRevision(tenantId, published.id, revision))
      .returning(writtenDocumentColumns),
    document,
    { copy: CONTENT_COPY.PUBLISHED, isDraftCleared: false },
  );

  return !isUndefined(written);
}
