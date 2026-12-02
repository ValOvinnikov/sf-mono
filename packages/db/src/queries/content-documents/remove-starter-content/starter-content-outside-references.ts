import type { TDb } from '@shinefold/db/client';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import {
  and,
  eq,
  exists,
  inArray,
  isNull,
  notInArray,
  type SQL,
} from 'drizzle-orm';

import type {
  TStarterContentRemoval,
  TStarterContentUnlink,
} from './starter-content-ctes';

export function hasOutsideReference(
  db: TDb,
  tenantId: string,
  unlinks: TStarterContentUnlink[],
  removals: TStarterContentRemoval[],
): SQL {
  const listedIds = [...unlinks, ...removals].map(
    ({ documentId }) => documentId,
  );

  return exists(
    db
      .select({ fromId: contentReferences.fromId })
      .from(contentReferences)
      .innerJoin(
        contentDocuments,
        and(
          eq(contentDocuments.tenantId, contentReferences.tenantId),
          eq(contentDocuments.id, contentReferences.fromId),
        ),
      )
      .where(
        and(
          eq(contentReferences.tenantId, tenantId),
          isNull(contentDocuments.deletedAt),
          inArray(
            contentReferences.toId,
            removals.map(({ documentId }) => documentId),
          ),
          notInArray(contentReferences.fromId, listedIds),
        ),
      ),
  );
}
