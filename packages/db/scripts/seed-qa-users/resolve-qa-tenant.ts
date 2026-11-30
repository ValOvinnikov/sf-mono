import { getTenantOwnerEmail } from '@shinefold/db/queries/memberships';
import { getTenantByDomain } from '@shinefold/db/queries/tenant-domains';
import { findUserByEmail } from '@shinefold/db/queries/users';
import type { TUser } from '@shinefold/db/schema/auth';
import type { TTenant } from '@shinefold/db/schema/tenants';

export type TQaTenant = {
  tenant: TTenant;
  owner: TUser;
  ownerEmail: string;
};

export async function resolveQaTenant(domain: string): Promise<TQaTenant> {
  const tenant = await getTenantByDomain(domain);
  if (!tenant) {
    throw new Error(
      `seed-qa-users: no tenant serves "${domain}"; nothing was written.`,
    );
  }

  const ownerEmail = await getTenantOwnerEmail(tenant.id);
  const owner = ownerEmail && (await findUserByEmail(ownerEmail));
  if (!ownerEmail || !owner) {
    throw new Error(
      `seed-qa-users: tenant "${tenant.name}" (${domain}) has no owner account yet; nothing was written.`,
    );
  }

  return { tenant, owner, ownerEmail };
}
