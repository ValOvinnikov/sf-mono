import type { TDb } from '@shinefold/db/client';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { and, eq, exists, inArray, type SQL } from 'drizzle-orm';

import type { removalsCte } from './starter-content-ctes';
import {
  changedCopyColumns,
  liveListedDocument,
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
        ),
      )
      .returning({ toId: contentReferences.toId }),
  );
}
