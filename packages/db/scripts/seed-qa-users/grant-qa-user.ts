import { GRANTED_VIA } from '@shinefold/db/constants';
import { createAdmin, getAdminByUserId } from '@shinefold/db/queries/admins';
import { createMembership } from '@shinefold/db/queries/memberships';

import type { TQaGrant } from './qa-users';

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

  await createMembership(userId, grant.tenantId, grant.membershipRole);
}
