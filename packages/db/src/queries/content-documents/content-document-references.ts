import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { castTo } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { raiseContentVersionWhere } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import { sqlTextArray } from '@shinefold/db/utils/sql-text-array/sql-text-array';
import { collectReferenceIds } from '@shinefold/utils/sanity-document-id';
import { and, eq, exists, notInArray, or, sql } from 'drizzle-orm';
import type { WithSubqueryWithSelection } from 'drizzle-orm/pg-core';
import type { TypedQueryBuilder } from 'drizzle-orm/query-builders/query-builder';

export const writtenDocumentColumns = {
  tenantId: contentDocuments.tenantId,
  id: contentDocuments.id,
  revision: contentDocuments.revision,
};

type TWrittenDocumentColumns = typeof writtenDocumentColumns;
export type TWrittenDocument = WithSubqueryWithSelection<
  TWrittenDocumentColumns,
  string
>;

type TReferenceWrite = {
  copy: TContentCopy;
  isDraftCleared: boolean;
  isContentVersionRaised?: boolean;
};

function insertReferences(
  written: TWrittenDocument,
  document: TContentDocument,
  copy: TContentCopy,
) {
  const db = getDb();
  const toIds = sqlTextArray(collectReferenceIds(document));

  return db
    .insert(contentReferences)
    .select(
      db
        .select({
          tenantId: written.tenantId,
          fromId: written.id,
          toId: sql<string>`unnest(${toIds})`.as(contentReferences.toId.name),
          copy: castTo(contentReferences.copy, sql`${copy}`),
        })
        .from(written),
    )
    .onConflictDoNothing()
    .returning({ toId: contentReferences.toId });
}

function deleteStaleReferences(
  written: TWrittenDocument,
  document: TContentDocument,
  { copy, isDraftCleared }: TReferenceWrite,
) {
  const db = getDb();
  const staleOfCopy = and(
    eq(contentReferences.copy, copy),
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
          ? or(eq(contentReferences.copy, CONTENT_COPY.DRAFT), staleOfCopy)
          : staleOfCopy,
      ),
    )
    .returning({ toId: contentReferences.toId });
}

// One statement, because `neon-http` has no transactions: a document and its reference rows are written together or not at all.
export async function writeContentDocumentWithReferences(
  write: TypedQueryBuilder<TWrittenDocumentColumns>,
  document: TContentDocument,
  referenceWrite: TReferenceWrite,
): Promise<TMaybeUndefined<{ revision: number }>> {
  const db = getDb();
  const written = db.$with('written').as(write);
  const staleReferences = db
    .$with('stale_references')
    .as(deleteStaleReferences(written, document, referenceWrite));
  const references = db
    .$with('references')
    .as(insertReferences(written, document, referenceWrite.copy));
  const raisedVersions = referenceWrite.isContentVersionRaised
    ? [
        db
          .$with('raised_content_version')
          .as(
            raiseContentVersionWhere(
              sql`(${db.select({ tenantId: written.tenantId }).from(written)})`,
            ),
          ),
      ]
    : [];

  const [row] = await db
    .with(written, staleReferences, references, ...raisedVersions)
    .select({ revision: written.revision })
    .from(written);

  return row;
}
