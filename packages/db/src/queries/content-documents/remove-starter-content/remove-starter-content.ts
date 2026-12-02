import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { raiseContentVersionWhere } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { exists, sql } from 'drizzle-orm';

import {
  removalsCte,
  type TStarterContentRemoval,
  type TStarterContentUnlink,
  unlinksCte,
  verdictCte,
} from './starter-content-ctes';
import { hasOutsideReference } from './starter-content-outside-references';
import {
  changedCte,
  isListedTwice,
  removedCte,
  staleReferencesCte,
} from './starter-content-removals';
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

// One statement, because `neon-http` has no transactions: every listed revision and every live referrer of a removal is checked, and the whole removal written, together or not at all.
export async function removeStarterContent({
  tenantId,
  unlinks,
  removals,
}: TRemoveStarterContentInput): Promise<
  TMaybeUndefined<TChangedPublishedCopy[]>
> {
  if (!hasArrayGotItems(unlinks) && !hasArrayGotItems(removals)) return [];
  if (isListedTwice(unlinks, removals)) return undefined;

  const db = getDb();
  const verdict = verdictCte(
    db,
    tenantId,
    [...unlinks, ...removals],
    hasOutsideReference(db, tenantId, unlinks, removals),
  );
  const isCurrent = sql`(select ${verdict.isCurrent} from ${verdict})`;
  const unlinkRows = unlinksCte(db, unlinks);
  const removalRows = removalsCte(db, removals);
  const previous = previousCte(db, tenantId, unlinkRows, isCurrent);
  const unlinked = unlinkedCte(db, tenantId, unlinkRows, isCurrent);
  const removed = removedCte(db, tenantId, removalRows, isCurrent);
  const changed = changedCte(db, previous, unlinked, removed);
  const staleReferences = staleReferencesCte(
    db,
    tenantId,
    removed,
    unlinked,
    isCurrent,
  );
  const versioned = db
    .$with('versioned')
    .as(
      raiseContentVersionWhere(
        tenantId,
        exists(db.select({ before: changed.before }).from(changed)),
      ),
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
