import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import {
  findMovedContentDocumentLastSave,
  type TContentDocumentLastSave,
} from '@shinefold/db/queries/content-documents/content-document-last-save';
import { copyPublishedReferencesToDraft } from '@shinefold/db/queries/content-documents/published-references-to-draft';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { raiseContentVersionWhere } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { and, eq, exists, sql } from 'drizzle-orm';

import { unpublishCopies } from './unpublish-copies';

export type TUnpublishContentDocumentResult = TResult<
  { published: TContentDocument; revision: number },
  TMaybeUndefined<TContentDocumentLastSave>
>;

// One statement, because `neon-http` has no transactions: the copies, their
// reference rows and the tenant's content version change together.
export async function unpublishContentDocument(
  tenantId: string,
  id: string,
  revision: number,
  userId: string,
): Promise<TUnpublishContentDocumentResult> {
  const db = getDb();

  const unpublished = db
    .$with('unpublished')
    .as(unpublishCopies(tenantId, id, revision, userId));
  const ofUnpublished = and(
    eq(contentReferences.tenantId, unpublished.tenantId),
    eq(contentReferences.fromId, unpublished.id),
    eq(contentReferences.copy, CONTENT_COPY.PUBLISHED),
  );
  const draftReferences = db
    .$with('draft_references')
    .as(
      copyPublishedReferencesToDraft(
        unpublished,
        sql`${unpublished.hadNoDraft}`,
      ),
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
      raiseContentVersionWhere(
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
