import type { TDb } from '@shinefold/db/client';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { and, eq, exists, inArray, type SQL, sql } from 'drizzle-orm';

import type {
  removalsCte,
  TStarterContentRemoval,
  TStarterContentUnlink,
} from './starter-content-ctes';
import {
  changedCopyColumns,
  liveListedDocument,
  type previousCte,
  type unlinkedCte,
} from './starter-content-writes';

type TRemovalRows = ReturnType<typeof removalsCte>;

export function removedCte(
  db: TDb,
  tenantId: string,
  removalRows: TRemovalRows,
  isCurrent: SQL,
) {
  return db.$with('removed').as(
    db
      .delete(contentDocuments)
      .where(
        and(
          liveListedDocument(tenantId, isCurrent),
          exists(
            db
              .select({ id: removalRows.documentId })
              .from(removalRows)
              .where(
                and(
                  eq(removalRows.documentId, contentDocuments.id),
                  eq(removalRows.revision, contentDocuments.revision),
                ),
              ),
          ),
        ),
      )
      .returning(changedCopyColumns),
  );
}

export function staleReferencesCte(
  db: TDb,
  tenantId: string,
  removed: ReturnType<typeof removedCte>,
  unlinked: ReturnType<typeof unlinkedCte>,
  isCurrent: SQL,
) {
  return db.$with('stale_references').as(
    db
      .delete(contentReferences)
      .where(
        and(
          isCurrent,
          eq(contentReferences.tenantId, tenantId),
          inArray(
            contentReferences.toId,
            db.select({ id: removed.id }).from(removed),
          ),
          inArray(
            contentReferences.fromId,
            db.select({ id: unlinked.id }).from(unlinked),
          ),
        ),
      )
      .returning({ toId: contentReferences.toId }),
  );
}

export function isListedTwice(
  unlinks: TStarterContentUnlink[],
  removals: TStarterContentRemoval[],
): boolean {
  const unlinkedIds = new Set(unlinks.map(({ documentId }) => documentId));

  return removals.some(({ documentId }) => unlinkedIds.has(documentId));
}

function publishedCopy(copy: ReturnType<typeof sql>, name: string) {
  return copy.mapWith(contentDocuments.published).as(name);
}

export function changedCte(
  db: TDb,
  previous: ReturnType<typeof previousCte>,
  unlinked: ReturnType<typeof unlinkedCte>,
  removed: ReturnType<typeof removedCte>,
) {
  return db.$with('changed').as(
    db
      .select({
        before: publishedCopy(sql`${previous.published}`, 'before'),
        after: publishedCopy(sql`${unlinked.published}`, 'after'),
      })
      .from(unlinked)
      .innerJoin(previous, eq(previous.id, unlinked.id))
      .where(sql`${unlinked.published} is distinct from ${previous.published}`)
      .unionAll(
        db
          .select({
            before: publishedCopy(sql`${removed.published}`, 'before'),
            after: publishedCopy(sql`null::jsonb`, 'after'),
          })
          .from(removed)
          .where(sql`${removed.published} is not null`),
      ),
  );
}
