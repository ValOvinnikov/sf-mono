import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { publishedCopyColumns } from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  deleteStaleWrittenReferences,
  insertWrittenReferences,
} from '@shinefold/db/queries/content-documents/content-document-references';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { sql } from 'drizzle-orm';

export async function replaceContentDocument(
  tenantId: string,
  document: TContentDocument,
): Promise<void> {
  const db = getDb();
  const published = publishedCopyColumns(document);
  const written = db.$with('written').as(
    db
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
      .returning({
        tenantId: contentDocuments.tenantId,
        id: contentDocuments.id,
      }),
  );
  const staleReferences = db.$with('stale_references').as(
    deleteStaleWrittenReferences(written, tenantId, document, {
      isDraftCleared: true,
    }),
  );
  const references = db
    .$with('references')
    .as(insertWrittenReferences(written, document, CONTENT_COPY.PUBLISHED));

  await db
    .with(written, staleReferences, references)
    .select({ id: written.id })
    .from(written);
}
