import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { publishedCopyColumns } from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  findContentDocumentLastSave,
  type TContentDocumentLastSave,
} from '@shinefold/db/queries/content-documents/content-document-last-save';
import { writtenDocumentColumns } from '@shinefold/db/queries/content-documents/content-document-reference-ctes';
import { writeContentDocumentWithReferences } from '@shinefold/db/queries/content-documents/content-document-references';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { and, eq, isNotNull, isNull, sql } from 'drizzle-orm';

export type TPublishedContentDocument = {
  revision: number;
  before: TMaybeUndefined<TContentDocument>;
  after: TContentDocument;
};

export type TPublishContentDocumentResult = TResult<
  TPublishedContentDocument,
  TMaybeUndefined<TContentDocumentLastSave>
>;

function draftAtRevision(tenantId: string, id: string, revision: number) {
  return and(
    eq(contentDocuments.tenantId, tenantId),
    eq(contentDocuments.id, id),
    eq(contentDocuments.revision, revision),
    isNull(contentDocuments.deletedAt),
    isNotNull(contentDocuments.draft),
  );
}

async function refusePublish(
  tenantId: string,
  id: string,
  revision: number,
): Promise<TPublishContentDocumentResult> {
  const lastSave = await findContentDocumentLastSave(tenantId, id);

  return errorResult(lastSave?.revision === revision ? undefined : lastSave);
}

export async function publishContentDocument(
  tenantId: string,
  id: string,
  revision: number,
  userId: string,
): Promise<TPublishContentDocumentResult> {
  const [read] = await getDb()
    .select({
      draft: contentDocuments.draft,
      published: contentDocuments.published,
    })
    .from(contentDocuments)
    .where(draftAtRevision(tenantId, id, revision));
  if (!read?.draft) return refusePublish(tenantId, id, revision);

  const { draft, published } = read;
  const publishedCopy = publishedCopyColumns(draft);

  const written = await writeContentDocumentWithReferences(
    getDb()
      .update(contentDocuments)
      .set({
        ...publishedCopy,
        draft: null,
        revision: sql`${contentDocuments.revision} + 1`,
        updatedAt: publishedCopy.publishedAt,
        updatedBy: userId,
      })
      .where(draftAtRevision(tenantId, id, revision))
      .returning(writtenDocumentColumns),
    draft,
    {
      copy: CONTENT_COPY.PUBLISHED,
      isDraftCleared: true,
      isContentVersionRaised: true,
    },
  );
  if (!written) return refusePublish(tenantId, id, revision);

  return okResult({
    revision: written.revision,
    before: published ?? undefined,
    after: draft,
  });
}
