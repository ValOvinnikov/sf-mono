import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import {
  contentDocumentReferenceCtes,
  writtenDocumentColumns,
} from '@shinefold/db/queries/content-documents/content-document-reference-ctes';
import type { TContentDocumentAtRevision } from '@shinefold/db/queries/content-documents/content-document-write-refusal';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { raisedContentVersionCte } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import { and, eq, exists, inArray, sql } from 'drizzle-orm';

import {
  isEveryListedRowLocked,
  lockedDraftsCte,
  lockedRedirectsCte,
} from './locked-rows';
import { redirectWriteCtes } from './redirect-write-ctes';
import { listedRedirects, type TRedirectWrites } from './redirect-writes';

// One statement, because `neon-http` has no transactions: every listed document and redirect write lands, or none does.
export async function writePublishedCopies(
  tenantId: string,
  listed: readonly TContentDocumentAtRevision[],
  drafts: readonly TContentDocument[],
  redirects: TRedirectWrites,
  userId: string,
) {
  const db = getDb();
  const publishedAt = new Date();
  const lockedDrafts = lockedDraftsCte(tenantId, listed);
  const lockedRedirects = lockedRedirectsCte(tenantId, redirects);
  const isAllLocked = isEveryListedRowLocked([
    [lockedDrafts, listed.length],
    [lockedRedirects, listedRedirects(redirects).length],
  ]);
  const [createdRedirects, updatedRedirects, deletedRedirects] =
    redirectWriteCtes(
      tenantId,
      redirects,
      lockedRedirects,
      isAllLocked,
      userId,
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
          isAllLocked,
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
  const writtenRows = db.$with('written_rows').as(
    db
      .select({
        id: written.id,
        revision: written.revision,
        published: written.published,
      })
      .from(written)
      .unionAll(db.select().from(createdRedirects))
      .unionAll(db.select().from(updatedRedirects))
      .unionAll(db.select().from(deletedRedirects)),
  );

  return db
    .with(
      lockedDrafts,
      lockedRedirects,
      written,
      createdRedirects,
      updatedRedirects,
      deletedRedirects,
      ...contentDocumentReferenceCtes(written, drafts, {
        copy: CONTENT_COPY.PUBLISHED,
        isDraftCleared: true,
      }),
      raisedVersion,
      writtenRows,
    )
    .select()
    .from(writtenRows);
}
