import { getDb } from '@shinefold/db/client';
import { GRANTED_VIA, MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import { createAdmin, getAdminByUserId } from '@shinefold/db/queries/admins';
import { createMembership } from '@shinefold/db/queries/memberships';
import { memberships } from '@shinefold/db/schema/memberships';
import { and, eq, ne } from 'drizzle-orm';

import type { TQaGrant } from './qa-users';

async function removeOtherOwners(
  userId: string,
  tenantId: string,
): Promise<void> {
  await getDb()
    .delete(memberships)
    .where(
      and(
        eq(memberships.tenantId, tenantId),
        eq(memberships.role, MEMBERSHIP_ROLE.OWNER),
        ne(memberships.userId, userId),
      ),
    );
}

export async function grantQaUser(
  userId: string,
  grant: TQaGrant,
): Promise<void> {
  if ('adminRole' in grant) {
    const existing = await getAdminByUserId(userId);
    if (!existing) {
      await createAdmin(userId, grant.adminRole, GRANTED_VIA.BREAK_GLASS);
    }
    return;
  }

  const { tenantId, membershipRole } = grant;
  await createMembership(userId, tenantId, membershipRole);
  if (membershipRole === MEMBERSHIP_ROLE.OWNER) {
    await removeOtherOwners(userId, tenantId);
  }
}
