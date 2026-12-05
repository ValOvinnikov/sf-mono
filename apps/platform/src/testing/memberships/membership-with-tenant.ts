import { mockMembership } from '@platform/testing/memberships/fixtures';
import { mockTenant } from '@platform/testing/tenants/fixtures';
import { MEMBERSHIP_ROLE, type TMembershipRole } from '@shinefold/db/constants';
import type { TMembershipWithTenant } from '@shinefold/db/queries/memberships';

export const mockMembershipWithTenant = (
  tenant = mockTenant(),
  role: TMembershipRole = MEMBERSHIP_ROLE.OWNER,
): TMembershipWithTenant => ({
  membership: mockMembership({ tenantId: tenant.id, role }),
  tenant,
});
