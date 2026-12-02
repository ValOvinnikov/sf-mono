import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import {
  findContentDocumentLastSave,
  type TContentDocumentLastSave,
} from '@shinefold/db/queries/content-documents/content-document-last-save';
import { writtenDocumentColumns } from '@shinefold/db/queries/content-documents/content-document-reference-ctes';
import { writeContentDocumentWithReferences } from '@shinefold/db/queries/content-documents/content-document-references';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { isUndefined } from '@shinefold/utils/primitives';
import { and, eq, isNull, sql } from 'drizzle-orm';

import { withoutFields, withStoredFields } from './kept-stored-fields';

export type TSaveContentDocumentDraftResult = TResult<
  { revision: number },
  TMaybeUndefined<TContentDocumentLastSave>
>;

function writeDraft(
  tenantId: string,
  document: TContentDocument,
  revision: TMaybeUndefined<number>,
  userId: string,
  keptFields: readonly string[],
) {
  const db = getDb();
  const draft = {
    type: document._type,
    language: document.language ?? null,
    updatedBy: userId,
  };

  if (isUndefined(revision)) {
    return db
      .insert(contentDocuments)
      .values({
        tenantId,
        id: document._id,
        ...draft,
        draft: withoutFields(document, keptFields),
      })
      .onConflictDoNothing()
      .returning(writtenDocumentColumns);
  }

  return db
    .update(contentDocuments)
    .set({
      ...draft,
      draft: withStoredFields(document, keptFields),
      revision: sql`${contentDocuments.revision} + 1`,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(contentDocuments.tenantId, tenantId),
        eq(contentDocuments.id, document._id),
        eq(contentDocuments.revision, revision),
        isNull(contentDocuments.deletedAt),
      ),
    )
    .returning(writtenDocumentColumns);
}

export async function saveContentDocumentDraft(
  tenantId: string,
  document: TContentDocument,
  revision: TMaybeUndefined<number>,
  userId: string,
  keptFields: readonly string[] = [],
): Promise<TSaveContentDocumentDraftResult> {
  const written = await writeContentDocumentWithReferences(
    writeDraft(tenantId, document, revision, userId, keptFields),
    document,
    { copy: CONTENT_COPY.DRAFT, isDraftCleared: false },
  );
  if (written) return okResult(written);

  return errorResult(await findContentDocumentLastSave(tenantId, document._id));
}
