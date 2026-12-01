import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { publishedCopyColumns } from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  deleteStaleWrittenReferences,
  insertWrittenReferences,
} from '@shinefold/db/queries/content-documents/content-document-references';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq, isNull, sql } from 'drizzle-orm';

export async function replaceContentDocumentAtRevision(
  tenantId: string,
  document: TContentDocument,
  revision: number,
): Promise<boolean> {
  const db = getDb();
  const published = publishedCopyColumns(document);
  const written = db.$with('written').as(
    db
      .update(contentDocuments)
      .set({
        ...published,
        revision: sql`${contentDocuments.revision} + 1`,
        updatedAt: published.publishedAt,
      })
      .where(
        and(
          eq(contentDocuments.tenantId, tenantId),
          eq(contentDocuments.id, published.id),
          eq(contentDocuments.revision, revision),
          isNull(contentDocuments.deletedAt),
        ),
      )
      .returning({
        tenantId: contentDocuments.tenantId,
        id: contentDocuments.id,
      }),
  );
  const staleReferences = db.$with('stale_references').as(
    deleteStaleWrittenReferences(written, tenantId, document, {
      isDraftCleared: false,
    }),
  );
  const references = db
    .$with('references')
    .as(insertWrittenReferences(written, document, CONTENT_COPY.PUBLISHED));

  const replaced = await db
    .with(written, staleReferences, references)
    .select({ id: written.id })
    .from(written);

  return hasArrayGotItems(replaced);
}
