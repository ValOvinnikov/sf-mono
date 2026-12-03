import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import type { TMaybeUndefined } from '@shinefold/config/types';

const memberOf = async (tenantId: string): Promise<TTenantMembershipContext> =>
  mockMembershipContext(mockReadyTenant({ id: tenantId }));

export const findTenantMembership =
  vi.fn<
    (tenantId: string) => Promise<TMaybeUndefined<TTenantMembershipContext>>
  >(memberOf);

export const requireTenantMembership = vi.fn(memberOf);
