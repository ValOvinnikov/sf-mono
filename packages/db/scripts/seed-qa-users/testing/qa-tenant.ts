import { userPersonalColumns } from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { insertTestUser, type TTestDb } from '@shinefold/db/testing/fixtures';
import { mockMembership } from '@shinefold/db/testing/memberships/fixtures';

import type { TQaTenant } from '../resolve-qa-tenant';

export async function insertTestQaTenant(
  db: TTestDb,
  tenant: TTenant,
  ownerEmail: string,
): Promise<TQaTenant> {
  const owner = await insertTestUser(
    db,
    userPersonalColumns({ email: ownerEmail }),
  );
  await mockMembership(db, { userId: owner.id, tenantId: tenant.id });

  return { tenant, owner, ownerEmail };
}
