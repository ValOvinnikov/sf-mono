import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import type { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { castTo } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { collectReferenceIds } from '@shinefold/utils/sanity-document-id';
import { and, eq, exists, notInArray, or, sql } from 'drizzle-orm';
import type { WithSubqueryWithSelection } from 'drizzle-orm/pg-core';

export type TWrittenContentDocument = WithSubqueryWithSelection<
  {
    tenantId: typeof contentDocuments.tenantId;
    id: typeof contentDocuments.id;
  },
  string
>;

export function insertWrittenReferences(
  written: TWrittenContentDocument,
  document: TContentDocument,
  copy: TContentCopy,
) {
  const db = getDb();
  const toIdArray = sql`array[${sql.join(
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
          toId: sql<string>`unnest(${toIdArray})`.as(
            contentReferences.toId.name,
          ),
          copy: castTo(contentReferences.copy, sql`${copy}`),
        })
        .from(written),
    )
    .onConflictDoNothing()
    .returning({ toId: contentReferences.toId });
}

export function deleteStaleWrittenReferences(
  written: TWrittenContentDocument,
  tenantId: string,
  document: TContentDocument,
  { isDraftCleared }: { isDraftCleared: boolean },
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
        eq(contentReferences.tenantId, tenantId),
        eq(contentReferences.fromId, document._id),
        isDraftCleared
          ? or(eq(contentReferences.copy, CONTENT_COPY.DRAFT), stalePublished)
          : stalePublished,
        exists(db.select({ id: written.id }).from(written)),
      ),
    )
    .returning({ toId: contentReferences.toId });
}
