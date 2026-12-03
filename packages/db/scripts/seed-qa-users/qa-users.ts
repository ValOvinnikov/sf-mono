import { AUTH_APP, type TAuthApp } from '@shinefold/config/constants';
import {
  ADMIN_ROLE,
  MEMBERSHIP_ROLE,
  type TAdminRole,
  type TMembershipRole,
} from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { isDefined } from 'remeda';

export const SEED_QA_USERS_TOOL = 'seed-qa-users';

const QA_EMAIL_DOMAIN = 'shinefold.test';

export type TQaGrant =
  | { adminRole: TAdminRole }
  | { tenantId: string; membershipRole: TMembershipRole };

export type TQaUser = {
  email: string;
  app: TAuthApp;
  grant: TQaGrant;
};

function qaEmail(...parts: string[]): string {
  return `qa.${parts.join('.')}@${QA_EMAIL_DOMAIN}`.toLowerCase();
}

export const QA_SITELESS_EMAIL = qaEmail('siteless');

function tenantMember(
  tenant: TTenant,
  membershipRole: TMembershipRole,
): TQaUser {
  return {
    email: qaEmail(membershipRole, tenant.primaryDomain.replaceAll('.', '-')),
    app:
      membershipRole === MEMBERSHIP_ROLE.READER
        ? AUTH_APP.SITE
        : AUTH_APP.PLATFORM,
    grant: { tenantId: tenant.id, membershipRole },
  };
}

// The editor sits on the first Sanity tenant and on the Postgres tenant, which gets no reader.
export function listQaUsers(
  tenants: TTenant[],
  postgresTenant?: TTenant,
): TQaUser[] {
  const [editorTenant] = tenants;
  const everyTenant = [...tenants, postgresTenant].filter(isDefined);

  const operators = Object.values(ADMIN_ROLE).map((adminRole): TQaUser => ({
    email: qaEmail(adminRole),
    app: AUTH_APP.PLATFORM,
    grant: { adminRole },
  }));
  const readers = tenants.map((tenant) =>
    tenantMember(tenant, MEMBERSHIP_ROLE.READER),
  );
  const editors = [editorTenant, postgresTenant]
    .filter(isDefined)
    .map((tenant) => tenantMember(tenant, MEMBERSHIP_ROLE.EDITOR));

  const owners = everyTenant.map((tenant) =>
    tenantMember(tenant, MEMBERSHIP_ROLE.OWNER),
  );

  return [...operators, ...readers, ...editors, ...owners];
}
