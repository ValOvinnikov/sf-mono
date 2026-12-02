import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { POST_TAKEAWAYS_FIELD } from '@shinefold/config/content-model';
import type { TPostTakeaways } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { currentCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { writtenDocumentColumns } from '@shinefold/db/queries/content-documents/content-document-reference-ctes';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { castTo } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { sqlTextArray } from '@shinefold/db/utils/sql-text-array/sql-text-array';
import { and, eq, isNotNull, isNull, type SQL, sql } from 'drizzle-orm';
import { isEmpty } from 'remeda';

function livePost(tenantId: string, postId: string) {
  return and(
    eq(contentDocuments.tenantId, tenantId),
    eq(contentDocuments.id, postId),
    eq(contentDocuments.type, POST_PAGE_TYPE),
    isNull(contentDocuments.deletedAt),
  );
}

function setSummary(
  tenantId: string,
  postId: string,
  takeaways: TPostTakeaways,
  draftCondition: SQL,
) {
  return getDb()
    .update(contentDocuments)
    .set({
      draft: sql`jsonb_set(${currentCopy()}, ${sqlTextArray([POST_TAKEAWAYS_FIELD])}, ${sql.param(takeaways, contentDocuments.draft)}::jsonb)`,
      updatedAt: new Date(),
    })
    .where(and(livePost(tenantId, postId), draftCondition))
    .returning(writtenDocumentColumns);
}

// Two updates split on whether a draft exists, because each re-checks its condition against a concurrently saved row; a lost race writes nothing and returns false.
export async function setPostSummaryDraft(
  tenantId: string,
  postId: string,
  takeaways: TPostTakeaways,
): Promise<boolean> {
  const db = getDb();
  const createdDraft = db
    .$with('created_draft')
    .as(
      setSummary(tenantId, postId, takeaways, isNull(contentDocuments.draft)),
    );
  const editedDraft = db
    .$with('edited_draft')
    .as(
      setSummary(
        tenantId,
        postId,
        takeaways,
        isNotNull(contentDocuments.draft),
      ),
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
            createdDraft,
            and(
              eq(createdDraft.tenantId, contentReferences.tenantId),
              eq(createdDraft.id, contentReferences.fromId),
            ),
          )
          .where(eq(contentReferences.copy, CONTENT_COPY.PUBLISHED)),
      )
      .onConflictDoNothing()
      .returning({ toId: contentReferences.toId }),
  );

  const written = await db
    .with(createdDraft, editedDraft, copiedReferences)
    .select({ id: createdDraft.id })
    .from(createdDraft)
    .fullJoin(editedDraft, eq(createdDraft.id, editedDraft.id));

  return !isEmpty(written);
}
