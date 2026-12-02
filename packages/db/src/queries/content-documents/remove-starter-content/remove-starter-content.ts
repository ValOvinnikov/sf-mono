import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb, type TDb } from '@shinefold/db/client';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { tenants } from '@shinefold/db/schema/tenants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq, exists, sql } from 'drizzle-orm';

import {
  removalsCte,
  type TStarterContentRemoval,
  type TStarterContentUnlink,
  unlinksCte,
  verdictCte,
} from './starter-content-ctes';
import { removedCte, staleReferencesCte } from './starter-content-removals';
import { previousCte, unlinkedCte } from './starter-content-writes';

export type { TStarterContentRemoval, TStarterContentUnlink };

export type TRemoveStarterContentInput = {
  tenantId: string;
  unlinks: TStarterContentUnlink[];
  removals: TStarterContentRemoval[];
};

export type TChangedPublishedCopy = {
  before: TContentDocument;
  after: TMaybeUndefined<TContentDocument>;
};

function publishedCopy(copy: ReturnType<typeof sql>, name: string) {
  return copy.mapWith(contentDocuments.published).as(name);
}

function changedCte(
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

// One statement, because `neon-http` has no transactions: every listed revision is checked, and the whole removal written, together or not at all.
export async function removeStarterContent({
  tenantId,
  unlinks,
  removals,
}: TRemoveStarterContentInput): Promise<
  TMaybeUndefined<TChangedPublishedCopy[]>
> {
  if (!hasArrayGotItems(unlinks) && !hasArrayGotItems(removals)) return [];

  const db = getDb();
  const verdict = verdictCte(db, tenantId, [...unlinks, ...removals]);
  const isCurrent = sql`(select ${verdict.isCurrent} from ${verdict})`;
  const unlinkRows = unlinksCte(db, unlinks);
  const removalRows = removalsCte(db, removals);
  const previous = previousCte(db, tenantId, unlinkRows, isCurrent);
  const unlinked = unlinkedCte(db, tenantId, unlinkRows, isCurrent);
  const removed = removedCte(db, tenantId, removalRows, isCurrent);
  const changed = changedCte(db, previous, unlinked, removed);
  const staleReferences = staleReferencesCte(db, tenantId, removed, isCurrent);
  const versioned = db.$with('versioned').as(
    db
      .update(tenants)
      .set({ contentVersion: sql`${tenants.contentVersion} + 1` })
      .where(
        and(
          eq(tenants.id, tenantId),
          exists(db.select({ before: changed.before }).from(changed)),
        ),
      )
      .returning({ id: tenants.id }),
  );

  const rows = await db
    .with(
      verdict,
      unlinkRows,
      removalRows,
      previous,
      unlinked,
      removed,
      changed,
      staleReferences,
      versioned,
    )
    .select({
      isCurrent: verdict.isCurrent,
      before: changed.before,
      after: changed.after,
    })
    .from(verdict)
    .leftJoin(changed, sql`${verdict.isCurrent}`);

  if (!rows.some(({ isCurrent: current }) => current)) return undefined;

  return rows.flatMap(({ before, after }) =>
    before ? [{ before, after: after ?? undefined }] : [],
  );
}
