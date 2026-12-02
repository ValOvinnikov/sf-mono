import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import {
  findMovedContentDocumentLastSave,
  liveDocumentAtRevision,
  type TContentDocumentLastSave,
} from '@shinefold/db/queries/content-documents/content-document-revision';
import { raiseContentVersionWhen } from '@shinefold/db/queries/content-documents/content-version';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { castTo } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { and, eq, exists, isNotNull, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

export type TUnpublishContentDocumentResult = TResult<
  { published: TContentDocument; revision: number },
  TMaybeUndefined<TContentDocumentLastSave>
>;

const before = alias(contentDocuments, 'before_unpublish');

// One statement, because `neon-http` has no transactions: the copies, their
// reference rows and the tenant's content version change together.
export async function unpublishContentDocument(
  tenantId: string,
  id: string,
  revision: number,
  userId: string,
): Promise<TUnpublishContentDocumentResult> {
  const db = getDb();

  const unpublished = db.$with('unpublished').as(
    db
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
      }),
  );
  const ofUnpublished = and(
    eq(contentReferences.tenantId, unpublished.tenantId),
    eq(contentReferences.fromId, unpublished.id),
    eq(contentReferences.copy, CONTENT_COPY.PUBLISHED),
  );
  const draftReferences = db.$with('draft_references').as(
    db
      .insert(contentReferences)
      .select(
        db
          .select({
            tenantId: contentReferences.tenantId,
            fromId: contentReferences.fromId,
            toId: contentReferences.toId,
            copy: castTo(contentReferences.copy, sql`${CONTENT_COPY.DRAFT}`),
          })
          .from(contentReferences)
          .innerJoin(unpublished, ofUnpublished)
          .where(sql`${unpublished.hadNoDraft}`),
      )
      .onConflictDoNothing()
      .returning({ toId: contentReferences.toId }),
  );
  const publishedReferences = db.$with('published_references').as(
    db
      .delete(contentReferences)
      .where(
        exists(
          db
            .select({ id: unpublished.id })
            .from(unpublished)
            .where(ofUnpublished),
        ),
      )
      .returning({ toId: contentReferences.toId }),
  );
  const raisedVersion = db
    .$with('raised_content_version')
    .as(
      raiseContentVersionWhen(
        tenantId,
        exists(db.select({ id: unpublished.id }).from(unpublished)),
      ),
    );

  const [row] = await db
    .with(unpublished, draftReferences, publishedReferences, raisedVersion)
    .select({
      published: unpublished.published,
      revision: unpublished.revision,
    })
    .from(unpublished);

  if (row?.published) {
    return okResult({ published: row.published, revision: row.revision });
  }

  return errorResult(
    await findMovedContentDocumentLastSave(tenantId, id, revision),
  );
}
