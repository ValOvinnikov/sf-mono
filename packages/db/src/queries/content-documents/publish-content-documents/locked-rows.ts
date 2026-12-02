import { getDb } from '@shinefold/db/client';
import { ROW_LOCK } from '@shinefold/db/constants';
import { liveDocumentAtRevision } from '@shinefold/db/queries/content-documents/content-document-last-save';
import type { TContentDocumentAtRevision } from '@shinefold/db/queries/content-documents/content-document-write-refusal';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, isNotNull, or, type SQL, sql } from 'drizzle-orm';

import { listedRedirects, type TRedirectWrites } from './redirect-writes';

function lockedAtRevisions(
  name: string,
  listed: readonly TContentDocumentAtRevision[],
  toCondition: (entry: TContentDocumentAtRevision) => SQL | undefined,
) {
  const db = getDb();

  return db.$with(name).as(
    db
      .select({ id: contentDocuments.id })
      .from(contentDocuments)
      .where(or(sql`false`, ...listed.map(toCondition)))
      .for(ROW_LOCK.UPDATE),
  );
}

export function lockedDraftsCte(
  tenantId: string,
  listed: readonly TContentDocumentAtRevision[],
) {
  return lockedAtRevisions('locked_drafts', listed, ({ id, revision }) =>
    and(
      liveDocumentAtRevision(tenantId, id, revision),
      isNotNull(contentDocuments.draft),
    ),
  );
}

export function lockedRedirectsCte(
  tenantId: string,
  redirects: TRedirectWrites,
) {
  return lockedAtRevisions(
    'locked_redirects',
    listedRedirects(redirects),
    ({ id, revision }) => liveDocumentAtRevision(tenantId, id, revision),
  );
}

export type TLockedRows = ReturnType<typeof lockedDraftsCte>;

export function isEveryListedRowLocked(
  locked: readonly [TLockedRows, number][],
): SQL {
  return sql.join(
    locked.map(
      ([rows, count]) => sql`(select count(*) from ${rows}) = ${count}`,
    ),
    sql` and `,
  );
}
