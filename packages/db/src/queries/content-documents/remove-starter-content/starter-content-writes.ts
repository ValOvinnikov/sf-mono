import type { TDb } from '@shinefold/db/client';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, eq, isNull, type SQL, sql } from 'drizzle-orm';

import { type unlinksCte, withoutMembers } from './starter-content-ctes';

type TUnlinkRows = ReturnType<typeof unlinksCte>;

export const changedCopyColumns = {
  id: contentDocuments.id,
  published: contentDocuments.published,
};

export function liveListedDocument(tenantId: string, isCurrent: SQL) {
  return and(
    isCurrent,
    eq(contentDocuments.tenantId, tenantId),
    isNull(contentDocuments.deletedAt),
  );
}

export function previousCte(
  db: TDb,
  tenantId: string,
  unlinkRows: TUnlinkRows,
  isCurrent: SQL,
) {
  return db.$with('previous').as(
    db
      .select(changedCopyColumns)
      .from(contentDocuments)
      .innerJoin(
        unlinkRows,
        and(
          liveListedDocument(tenantId, isCurrent),
          eq(contentDocuments.id, unlinkRows.documentId),
        ),
      ),
  );
}

export function unlinkedCte(
  db: TDb,
  tenantId: string,
  unlinkRows: TUnlinkRows,
  isCurrent: SQL,
) {
  const field = sql`${unlinkRows.field}`;
  const keys = sql`${unlinkRows.keys}`;

  return db.$with('unlinked').as(
    db
      .update(contentDocuments)
      .set({
        draft: withoutMembers(sql`${contentDocuments.draft}`, field, keys),
        published: withoutMembers(
          sql`${contentDocuments.published}`,
          field,
          keys,
        ),
        revision: sql`${contentDocuments.revision} + 1`,
        updatedAt: sql`now()`,
      })
      .from(unlinkRows)
      .where(
        and(
          liveListedDocument(tenantId, isCurrent),
          eq(contentDocuments.id, unlinkRows.documentId),
          eq(contentDocuments.revision, unlinkRows.revision),
        ),
      )
      .returning(changedCopyColumns),
  );
}
