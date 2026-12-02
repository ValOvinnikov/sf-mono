import { AUTH_APP } from '@shinefold/config/constants';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import { listMembershipsWithTenantsForUser } from '@shinefold/db/queries/memberships';
import type { TTenant } from '@shinefold/db/schema/tenants';

import { replaceQaSession } from './qa-session';
import { QA_SITELESS_EMAIL } from './qa-users';
import type { TSeededSession } from './seed-qa-users';
import { upsertQaUser } from './upsert-qa-user';

export type TRemoveQaSite = (tenant: TTenant) => Promise<void>;

export async function seedSitelessQaUser(
  removeSite: TRemoveQaSite,
): Promise<TSeededSession> {
  const { id } = await upsertQaUser(QA_SITELESS_EMAIL);

  const owned = await listMembershipsWithTenantsForUser(id);
  for (const { membership, tenant } of owned) {
    if (membership.role === MEMBERSHIP_ROLE.OWNER) {
      await removeSite(tenant);
    }
  }

  return {
    email: QA_SITELESS_EMAIL,
    app: AUTH_APP.PLATFORM,
    tenant: undefined,
    sessionToken: await replaceQaSession(id, AUTH_APP.PLATFORM),
  };
}
