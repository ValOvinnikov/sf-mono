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
import { indexBy, partition, uniqueBy } from 'remeda';

import { writePublishedCopies } from './published-copies-write';
import {
  listedRedirects,
  NO_REDIRECT_WRITES,
  type TRedirectWrites,
} from './redirect-writes';

export type TPublishedContentDocument = {
  id: string;
  revision: number;
  before: TMaybeUndefined<TContentDocument>;
  after: TContentDocument;
};

export type TWrittenRedirect = {
  id: string;
  before: TMaybeUndefined<TContentDocument>;
  after: TMaybeUndefined<TContentDocument>;
};

export type TPublishContentDocumentsResult = TResult<
  { documents: TPublishedContentDocument[]; redirects: TWrittenRedirect[] },
  TContentWriteRefusal[]
>;

async function readListed(
  tenantId: string,
  listed: readonly TContentDocumentAtRevision[],
  redirects: TRedirectWrites,
) {
  const redirectsListed = listedRedirects(redirects);
  const read = await getDb()
    .select({
      ...contentWriteStateColumns,
      draft: contentDocuments.draft,
      published: contentDocuments.published,
    })
    .from(contentDocuments)
    .where(
      tenantDocumentsWithIds(
        tenantId,
        [...listed, ...redirectsListed].map(({ id }) => id),
      ),
    );
  const refusals = await Promise.all([
    findContentWriteRefusals(tenantId, listed, read, true),
    findContentWriteRefusals(tenantId, redirectsListed, read, false),
  ]);

  return { read, refusals: refusals.flat() };
}

export async function publishContentDocuments(
  tenantId: string,
  documents: readonly TContentDocumentAtRevision[],
  userId: string,
  redirects: TRedirectWrites = NO_REDIRECT_WRITES,
): Promise<TPublishContentDocumentsResult> {
  const listed = uniqueBy(documents, ({ id }) => id);
  if (!hasArrayGotItems(listed)) {
    return okResult({ documents: [], redirects: [] });
  }

  const { read, refusals } = await readListed(tenantId, listed, redirects);
  if (hasArrayGotItems(refusals)) return errorResult(refusals);

  const listedIds = new Set(listed.map(({ id }) => id));
  const drafts = read.flatMap(({ id, draft }) =>
    draft && listedIds.has(id) ? [draft] : [],
  );
  const written = await writePublishedCopies(
    tenantId,
    listed,
    drafts,
    redirects,
    userId,
  );
  const [writtenDocuments, writtenRedirects] = partition(written, ({ id }) =>
    listedIds.has(id),
  );
  if (writtenDocuments.length !== listed.length) {
    const reread = await readListed(tenantId, listed, redirects);

    return errorResult(reread.refusals);
  }

  const beforeById = indexBy(read, ({ id }) => id);
  const removedIds = new Set(redirects.remove.map(({ id }) => id));

  return okResult({
    documents: writtenDocuments.flatMap(({ id, revision, published }) =>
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
    redirects: writtenRedirects.map(({ id, published }) => ({
      id,
      before: beforeById[id]?.published ?? undefined,
      after: removedIds.has(id) ? undefined : (published ?? undefined),
    })),
  });
}
