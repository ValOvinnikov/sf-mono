import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { castTo } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { sqlJsonb } from '@shinefold/db/utils/sql-jsonb/sql-jsonb';
import { collectReferenceIds } from '@shinefold/utils/sanity-document-id';
import { and, eq, exists, not, or, type SQL, sql } from 'drizzle-orm';
import type {
  AnyPgColumn,
  WithSubqueryWithSelection,
} from 'drizzle-orm/pg-core';
import { fromEntries } from 'remeda';

export const writtenDocumentColumns = {
  tenantId: contentDocuments.tenantId,
  id: contentDocuments.id,
  revision: contentDocuments.revision,
};

export type TWrittenDocumentColumns = typeof writtenDocumentColumns;
export type TWrittenDocument = WithSubqueryWithSelection<
  TWrittenDocumentColumns,
  string
>;

export type TReferenceWrite = {
  copy: TContentCopy;
  isDraftCleared: boolean;
  isContentVersionRaised?: boolean;
};

function referenceIdsById(documents: readonly TContentDocument[]): SQL {
  return sqlJsonb(
    fromEntries(
      documents.map((document) => [
        document._id,
        collectReferenceIds(document),
      ]),
    ),
  );
}

function referenceIdsOf(referenceIds: SQL, fromId: AnyPgColumn): SQL {
  return sql`coalesce(${referenceIds} -> ${fromId}, '[]'::jsonb)`;
}

function insertReferences(
  written: TWrittenDocument,
  referenceIds: SQL,
  copy: TContentCopy,
) {
  const db = getDb();

  return db
    .insert(contentReferences)
    .select(
      db
        .select({
          tenantId: written.tenantId,
          fromId: written.id,
          toId: sql<string>`jsonb_array_elements_text(${referenceIdsOf(referenceIds, written.id)})`.as(
            contentReferences.toId.name,
          ),
          copy: castTo(contentReferences.copy, sql`${copy}`),
        })
        .from(written),
    )
    .onConflictDoNothing()
    .returning({ toId: contentReferences.toId });
}

function deleteStaleReferences(
  written: TWrittenDocument,
  referenceIds: SQL,
  { copy, isDraftCleared }: TReferenceWrite,
) {
  const db = getDb();
  const staleOfCopy = and(
    eq(contentReferences.copy, copy),
    not(
      sql`${referenceIdsOf(referenceIds, contentReferences.fromId)} @> to_jsonb(${contentReferences.toId})`,
    ),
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

export function contentDocumentReferenceCtes(
  written: TWrittenDocument,
  documents: readonly TContentDocument[],
  referenceWrite: TReferenceWrite,
) {
  const db = getDb();
  const referenceIds = referenceIdsById(documents);

  return [
    db
      .$with('stale_references')
      .as(deleteStaleReferences(written, referenceIds, referenceWrite)),
    db
      .$with('references')
      .as(insertReferences(written, referenceIds, referenceWrite.copy)),
  ] as const;
}
