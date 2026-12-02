import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { publishedCopyColumns } from '@shinefold/db/queries/content-documents/content-document-copy';
import { writtenDocumentColumns } from '@shinefold/db/queries/content-documents/content-document-reference-ctes';
import { writeContentDocumentWithReferences } from '@shinefold/db/queries/content-documents/content-document-references';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { sql } from 'drizzle-orm';

export async function replaceContentDocument(
  tenantId: string,
  document: TContentDocument,
): Promise<void> {
  const published = publishedCopyColumns(document);

  await writeContentDocumentWithReferences(
    getDb()
      .insert(contentDocuments)
      .values({ tenantId, ...published })
      .onConflictDoUpdate({
        target: [contentDocuments.tenantId, contentDocuments.id],
        set: {
          ...published,
          draft: null,
          revision: sql`${contentDocuments.revision} + 1`,
          updatedAt: published.publishedAt,
          deletedAt: null,
          deletedBy: null,
        },
      })
      .returning(writtenDocumentColumns),
    document,
    { copy: CONTENT_COPY.PUBLISHED, isDraftCleared: true },
  );
}
