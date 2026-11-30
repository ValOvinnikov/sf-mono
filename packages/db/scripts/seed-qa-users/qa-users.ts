import { AUTH_APP, type TAuthApp } from '@shinefold/config/constants';
import {
  ADMIN_ROLE,
  MEMBERSHIP_ROLE,
  type TAdminRole,
  type TMembershipRole,
} from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';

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

// The editor sits on the first tenant only.
export function listQaUsers(tenants: TTenant[]): TQaUser[] {
  const [editorTenant] = tenants;

  const operators = Object.values(ADMIN_ROLE).map((adminRole): TQaUser => ({
    email: qaEmail(adminRole),
    app: AUTH_APP.PLATFORM,
    grant: { adminRole },
  }));
  const members = tenants.flatMap((tenant) => [
    tenantMember(tenant, MEMBERSHIP_ROLE.OWNER),
    tenantMember(tenant, MEMBERSHIP_ROLE.READER),
  ]);
  const editor = editorTenant
    ? [tenantMember(editorTenant, MEMBERSHIP_ROLE.EDITOR)]
    : [];

  return [...operators, ...members, ...editor];
}
