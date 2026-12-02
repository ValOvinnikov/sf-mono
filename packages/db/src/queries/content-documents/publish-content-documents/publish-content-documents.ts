import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import {
  contentWriteStateColumns,
  findContentWriteRefusals,
  type TContentDocumentAtRevision,
  type TContentWriteRefusal,
  tenantDocumentsWithIds,
} from '@shinefold/db/queries/content-documents/content-document-write-refusal';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { indexBy, uniqueBy } from 'remeda';

import { writePublishedCopies } from './published-copies-write';

export type TPublishedContentDocument = {
  id: string;
  revision: number;
  before: TMaybeUndefined<TContentDocument>;
  after: TContentDocument;
};

export type TPublishContentDocumentsResult = TResult<
  TPublishedContentDocument[],
  TContentWriteRefusal[]
>;

async function readListedDocuments(
  tenantId: string,
  listed: readonly TContentDocumentAtRevision[],
) {
  return getDb()
    .select({
      ...contentWriteStateColumns,
      draft: contentDocuments.draft,
      published: contentDocuments.published,
    })
    .from(contentDocuments)
    .where(
      tenantDocumentsWithIds(
        tenantId,
        listed.map(({ id }) => id),
      ),
    );
}

async function refusePublish(
  tenantId: string,
  listed: readonly TContentDocumentAtRevision[],
): Promise<TPublishContentDocumentsResult> {
  const documents = await readListedDocuments(tenantId, listed);

  return errorResult(
    await findContentWriteRefusals(tenantId, listed, documents, true),
  );
}

export async function publishContentDocuments(
  tenantId: string,
  documents: readonly TContentDocumentAtRevision[],
  userId: string,
): Promise<TPublishContentDocumentsResult> {
  const listed = uniqueBy(documents, ({ id }) => id);
  if (!hasArrayGotItems(listed)) return okResult([]);

  const read = await readListedDocuments(tenantId, listed);
  const refusals = await findContentWriteRefusals(tenantId, listed, read, true);
  if (hasArrayGotItems(refusals)) return errorResult(refusals);

  const drafts = read.flatMap(({ draft }) => (draft ? [draft] : []));
  const written = await writePublishedCopies(tenantId, listed, drafts, userId);
  if (written.length !== listed.length) return refusePublish(tenantId, listed);

  const beforeById = indexBy(read, ({ id }) => id);

  return okResult(
    written.flatMap(({ id, revision, published }) =>
      published
        ? [
            {
              id,
              revision,
              before: beforeById[id]?.published ?? undefined,
              after: published,
            },
          ]
        : [],
    ),
  );
}
