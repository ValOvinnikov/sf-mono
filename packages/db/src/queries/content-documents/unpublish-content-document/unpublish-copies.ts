import { getDb } from '@shinefold/db/client';
import { liveDocumentAtRevision } from '@shinefold/db/queries/content-documents/content-document-last-save';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, eq, isNotNull, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

const before = alias(contentDocuments, 'before_unpublish');

export function unpublishCopies(
  tenantId: string,
  id: string,
  revision: number,
  userId: string,
) {
  return getDb()
    .update(contentDocuments)
    .set({
      draft: sql`coalesce(${contentDocuments.draft}, ${contentDocuments.published})`,
      published: null,
      publishedAt: null,
      updatedAt: new Date(),
      updatedBy: userId,
      revision: sql`${contentDocuments.revision} + 1`,
    })
    .from(before)
    .where(
      and(
        liveDocumentAtRevision(tenantId, id, revision),
        isNotNull(contentDocuments.published),
        eq(before.tenantId, contentDocuments.tenantId),
        eq(before.id, contentDocuments.id),
      ),
    )
    .returning({
      tenantId: contentDocuments.tenantId,
      id: contentDocuments.id,
      revision: contentDocuments.revision,
      published: before.published,
      hadNoDraft: sql<boolean>`${before.draft} is null`.as('had_no_draft'),
    });
}
