import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY, ROW_LOCK } from '@shinefold/db/constants';
import {
  contentDocumentReferenceCtes,
  writtenDocumentColumns,
} from '@shinefold/db/queries/content-documents/content-document-reference-ctes';
import type { TContentDocumentAtRevision } from '@shinefold/db/queries/content-documents/content-document-write-refusal';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { raisedContentVersionCte } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import {
  and,
  eq,
  exists,
  inArray,
  isNotNull,
  isNull,
  or,
  sql,
} from 'drizzle-orm';

function listedDrafts(
  tenantId: string,
  listed: readonly TContentDocumentAtRevision[],
) {
  return and(
    eq(contentDocuments.tenantId, tenantId),
    isNull(contentDocuments.deletedAt),
    isNotNull(contentDocuments.draft),
    or(
      ...listed.map(({ id, revision }) =>
        and(
          eq(contentDocuments.id, id),
          eq(contentDocuments.revision, revision),
        ),
      ),
    ),
  );
}

// One statement, because `neon-http` has no transactions: every listed document goes live, or none does.
export async function writePublishedCopies(
  tenantId: string,
  listed: readonly TContentDocumentAtRevision[],
  drafts: readonly TContentDocument[],
  userId: string,
) {
  const db = getDb();
  const publishedAt = new Date();
  const lockedDrafts = db
    .$with('locked_drafts')
    .as(
      db
        .select({ id: contentDocuments.id })
        .from(contentDocuments)
        .where(listedDrafts(tenantId, listed))
        .for(ROW_LOCK.UPDATE),
    );
  const written = db.$with('written').as(
    db
      .update(contentDocuments)
      .set({
        published: sql`${contentDocuments.draft}`,
        draft: null,
        revision: sql`${contentDocuments.revision} + 1`,
        publishedAt,
        updatedAt: publishedAt,
        updatedBy: userId,
      })
      .where(
        and(
          eq(contentDocuments.tenantId, tenantId),
          inArray(
            contentDocuments.id,
            db.select({ id: lockedDrafts.id }).from(lockedDrafts),
          ),
          sql`(select count(*) from ${lockedDrafts}) = ${listed.length}`,
        ),
      )
      .returning({
        ...writtenDocumentColumns,
        published: contentDocuments.published,
      }),
  );
  const raisedVersion = raisedContentVersionCte(
    tenantId,
    exists(db.select({ id: written.id }).from(written)),
  );

  return db
    .with(
      lockedDrafts,
      written,
      ...contentDocumentReferenceCtes(written, drafts, {
        copy: CONTENT_COPY.PUBLISHED,
        isDraftCleared: true,
      }),
      raisedVersion,
    )
    .select({
      id: written.id,
      revision: written.revision,
      published: written.published,
    })
    .from(written);
}
