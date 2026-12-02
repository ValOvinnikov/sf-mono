import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { isLivePersonOfTenant } from '@shinefold/db/queries/memberships/member-author-person';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { memberships } from '@shinefold/db/schema/memberships';
import { and, eq } from 'drizzle-orm';

export async function getMemberAuthorPersonId(
  tenantId: string,
  userId: string,
): Promise<TMaybeUndefined<string>> {
  const [row] = await getDb()
    .select({ personId: contentDocuments.id })
    .from(memberships)
    .innerJoin(
      contentDocuments,
      isLivePersonOfTenant(memberships.tenantId, memberships.authorPersonId),
    )
    .where(
      and(eq(memberships.tenantId, tenantId), eq(memberships.userId, userId)),
    );

  return row?.personId;
}
