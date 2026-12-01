import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import {
  contentDocuments,
  type TContentDocumentRow,
} from '@shinefold/db/schema/content-documents';
import { tenants } from '@shinefold/db/schema/tenants';
import { isNull } from '@shinefold/utils/primitives';
import {
  and,
  eq,
  exists,
  isNotNull,
  isNull as sqlIsNull,
  sql,
} from 'drizzle-orm';

export type TContentDocumentPublishedCopy = {
  published: TMaybeUndefined<TContentDocument>;
};

export function trashedDocuments(tenantId: string) {
  return and(
    eq(contentDocuments.tenantId, tenantId),
    isNotNull(contentDocuments.deletedAt),
  );
}

// One statement, because `neon-http` has no transactions: the trash state and
// the tenant's content version change together.
export async function changeContentDocumentTrashState(
  tenantId: string,
  id: string,
  trashState: Pick<TContentDocumentRow, 'deletedAt' | 'deletedBy'>,
): Promise<TMaybeUndefined<TContentDocumentPublishedCopy>> {
  const db = getDb();
  const isMovingToTrash = !isNull(trashState.deletedAt);

  const changed = db.$with('changed_document').as(
    db
      .update(contentDocuments)
      .set({ ...trashState, revision: sql`${contentDocuments.revision} + 1` })
      .where(
        and(
          eq(contentDocuments.tenantId, tenantId),
          eq(contentDocuments.id, id),
          isMovingToTrash
            ? sqlIsNull(contentDocuments.deletedAt)
            : isNotNull(contentDocuments.deletedAt),
        ),
      )
      .returning({ published: contentDocuments.published }),
  );
  const raisedVersion = db.$with('raised_content_version').as(
    db
      .update(tenants)
      .set({ contentVersion: sql`${tenants.contentVersion} + 1` })
      .where(
        and(
          eq(tenants.id, tenantId),
          exists(
            db
              .select({ published: changed.published })
              .from(changed)
              .where(isNotNull(changed.published)),
          ),
        ),
      )
      .returning({ id: tenants.id }),
  );

  const [row] = await db
    .with(changed, raisedVersion)
    .select({ published: changed.published })
    .from(changed);

  return row && { published: row.published ?? undefined };
}
