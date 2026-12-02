import {
  ERROR_CODE,
  PERSON_TYPE,
  type TErrorCode,
} from '@shinefold/config/constants';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { liveDocumentOfType } from '@shinefold/db/queries/content-documents/live-document';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { memberships } from '@shinefold/db/schema/memberships';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { isNull } from '@shinefold/utils/primitives';
import { and, eq, exists } from 'drizzle-orm';

export async function setMemberAuthorPersonId(
  tenantId: string,
  userId: string,
  personId: TMaybeNull<string>,
): Promise<TResult<TMaybeUndefined<string>, TErrorCode>> {
  const db = getDb();

  const [row] = await db
    .update(memberships)
    .set({ authorPersonId: personId })
    .where(
      and(
        eq(memberships.tenantId, tenantId),
        eq(memberships.userId, userId),
        isNull(personId)
          ? undefined
          : exists(
              db
                .select({ id: contentDocuments.id })
                .from(contentDocuments)
                .where(liveDocumentOfType(tenantId, personId, PERSON_TYPE)),
            ),
      ),
    )
    .returning({ authorPersonId: memberships.authorPersonId });

  return row
    ? okResult(row.authorPersonId ?? undefined)
    : errorResult(ERROR_CODE.DB_NOT_FOUND);
}
