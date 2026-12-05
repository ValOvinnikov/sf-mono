import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import {
  contentDocuments,
  type TContentDocumentRow,
} from '@shinefold/db/schema/content-documents';
import { raisedContentVersionCte } from '@shinefold/db/utils/raise-content-version/raise-content-version';
import { isNull } from '@shinefold/utils/primitives';
import {
  and,
  eq,
  exists,
  isNotNull,
  isNull as sqlIsNull,
  sql,
} from 'drizzle-orm';

export type TContentDocumentTrashChange = {
  type: string;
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
): Promise<TMaybeUndefined<TContentDocumentTrashChange>> {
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
      .returning({
        type: contentDocuments.type,
        published: contentDocuments.published,
      }),
  );
  const raisedVersion = raisedContentVersionCte(
    tenantId,
    exists(
      db
        .select({ published: changed.published })
        .from(changed)
        .where(isNotNull(changed.published)),
    ),
  );

  const [row] = await db
    .with(changed, raisedVersion)
    .select({ type: changed.type, published: changed.published })
    .from(changed);

  return row && { type: row.type, published: row.published ?? undefined };
}
