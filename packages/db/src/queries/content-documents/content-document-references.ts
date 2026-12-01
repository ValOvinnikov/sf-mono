import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { castTo } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { collectReferenceIds } from '@shinefold/utils/sanity-document-id';
import { and, eq, exists, notInArray, or, sql } from 'drizzle-orm';
import type { WithSubqueryWithSelection } from 'drizzle-orm/pg-core';
import type { TypedQueryBuilder } from 'drizzle-orm/query-builders/query-builder';

export const writtenDocumentColumns = {
  tenantId: contentDocuments.tenantId,
  id: contentDocuments.id,
};

type TWrittenDocumentColumns = typeof writtenDocumentColumns;
type TWrittenDocument = WithSubqueryWithSelection<
  TWrittenDocumentColumns,
  string
>;

function insertPublishedReferences(
  written: TWrittenDocument,
  document: TContentDocument,
) {
  const db = getDb();
  const toIds = sql`array[${sql.join(
    collectReferenceIds(document).map((toId) => sql`${toId}`),
    sql`, `,
  )}]::text[]`;

  return db
    .insert(contentReferences)
    .select(
      db
        .select({
          tenantId: written.tenantId,
          fromId: written.id,
          toId: sql<string>`unnest(${toIds})`.as(contentReferences.toId.name),
          copy: castTo(contentReferences.copy, sql`${CONTENT_COPY.PUBLISHED}`),
        })
        .from(written),
    )
    .onConflictDoNothing()
    .returning({ toId: contentReferences.toId });
}

function deleteStaleReferences(
  written: TWrittenDocument,
  document: TContentDocument,
  isDraftCleared: boolean,
) {
  const db = getDb();
  const stalePublished = and(
    eq(contentReferences.copy, CONTENT_COPY.PUBLISHED),
    notInArray(contentReferences.toId, collectReferenceIds(document)),
  );

  return db
    .delete(contentReferences)
    .where(
      and(
        exists(
          db
            .select({ id: written.id })
            .from(written)
            .where(
              and(
                eq(written.tenantId, contentReferences.tenantId),
                eq(written.id, contentReferences.fromId),
              ),
            ),
        ),
        isDraftCleared
          ? or(eq(contentReferences.copy, CONTENT_COPY.DRAFT), stalePublished)
          : stalePublished,
      ),
    )
    .returning({ toId: contentReferences.toId });
}

// One statement, because `neon-http` has no transactions: a document and its reference rows are written together or not at all.
export async function writeContentDocumentWithReferences(
  write: TypedQueryBuilder<TWrittenDocumentColumns>,
  document: TContentDocument,
  { isDraftCleared }: { isDraftCleared: boolean },
): Promise<boolean> {
  const db = getDb();
  const written = db.$with('written').as(write);
  const staleReferences = db
    .$with('stale_references')
    .as(deleteStaleReferences(written, document, isDraftCleared));
  const references = db
    .$with('references')
    .as(insertPublishedReferences(written, document));

  const rows = await db
    .with(written, staleReferences, references)
    .select({ id: written.id })
    .from(written);

  return hasArrayGotItems(rows);
}
