import { LANGUAGE_FIELD } from '@shinefold/config/content-model/fields';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import {
  findMovedContentDocumentLastSave,
  liveDocumentAtRevision,
  type TContentDocumentLastSave,
} from '@shinefold/db/queries/content-documents/content-document-last-save';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { and, eq, exists, isNotNull, sql } from 'drizzle-orm';

export type TDiscardContentDocumentDraftResult = TResult<
  { revision: number },
  TMaybeUndefined<TContentDocumentLastSave>
>;

// One statement, because `neon-http` has no transactions: the draft copy and
// its reference rows go together.
export async function discardContentDocumentDraft(
  tenantId: string,
  id: string,
  revision: number,
  userId: string,
): Promise<TDiscardContentDocumentDraftResult> {
  const db = getDb();

  const discarded = db.$with('discarded').as(
    db
      .update(contentDocuments)
      .set({
        draft: null,
        type: sql`${contentDocuments.published}->>'_type'`,
        language: sql`${contentDocuments.published}->>${LANGUAGE_FIELD}::text`,
        updatedAt: new Date(),
        updatedBy: userId,
        revision: sql`${contentDocuments.revision} + 1`,
      })
      .where(
        and(
          liveDocumentAtRevision(tenantId, id, revision),
          isNotNull(contentDocuments.draft),
          isNotNull(contentDocuments.published),
        ),
      )
      .returning({
        tenantId: contentDocuments.tenantId,
        id: contentDocuments.id,
        revision: contentDocuments.revision,
      }),
  );
  const draftReferences = db.$with('draft_references').as(
    db
      .delete(contentReferences)
      .where(
        exists(
          db
            .select({ id: discarded.id })
            .from(discarded)
            .where(
              and(
                eq(contentReferences.tenantId, discarded.tenantId),
                eq(contentReferences.fromId, discarded.id),
                eq(contentReferences.copy, CONTENT_COPY.DRAFT),
              ),
            ),
        ),
      )
      .returning({ toId: contentReferences.toId }),
  );

  const [row] = await db
    .with(discarded, draftReferences)
    .select({ revision: discarded.revision })
    .from(discarded);

  if (row) return okResult(row);

  return errorResult(
    await findMovedContentDocumentLastSave(tenantId, id, revision),
  );
}
