import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { POST_TAKEAWAYS_FIELD } from '@shinefold/config/content-model';
import type { TPostTakeaways } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { currentCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { writtenDocumentColumns } from '@shinefold/db/queries/content-documents/content-document-references';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { castTo } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { sqlTextArray } from '@shinefold/db/utils/sql-text-array/sql-text-array';
import { isUndefined } from '@shinefold/utils/primitives';
import { and, eq, isNull, sql } from 'drizzle-orm';

function livePost(tenantId: string, postId: string) {
  return and(
    eq(contentDocuments.tenantId, tenantId),
    eq(contentDocuments.id, postId),
    eq(contentDocuments.type, POST_PAGE_TYPE),
    isNull(contentDocuments.deletedAt),
  );
}

// One statement, because `neon-http` has no transactions; `before` reads the row as it was, so a draft created here gets the published copy's references.
export async function setPostSummaryDraft(
  tenantId: string,
  postId: string,
  takeaways: TPostTakeaways,
): Promise<boolean> {
  const db = getDb();
  const before = db.$with('before').as(
    db
      .select({
        hadDraft: sql<boolean>`${contentDocuments.draft} is not null`.as(
          'had_draft',
        ),
      })
      .from(contentDocuments)
      .where(livePost(tenantId, postId)),
  );
  const written = db.$with('written').as(
    db
      .update(contentDocuments)
      .set({
        draft: sql`jsonb_set(${currentCopy()}, ${sqlTextArray([POST_TAKEAWAYS_FIELD])}, ${sql.param(takeaways, contentDocuments.draft)}::jsonb)`,
        updatedAt: new Date(),
      })
      .where(livePost(tenantId, postId))
      .returning(writtenDocumentColumns),
  );
  const copiedReferences = db.$with('copied_references').as(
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
          .innerJoin(
            written,
            and(
              eq(written.tenantId, contentReferences.tenantId),
              eq(written.id, contentReferences.fromId),
            ),
          )
          .crossJoin(before)
          .where(
            and(
              eq(contentReferences.copy, CONTENT_COPY.PUBLISHED),
              sql`not ${before.hadDraft}`,
            ),
          ),
      )
      .onConflictDoNothing()
      .returning({ toId: contentReferences.toId }),
  );

  const [row] = await db
    .with(before, written, copiedReferences)
    .select({ id: written.id })
    .from(written);

  return !isUndefined(row);
}
