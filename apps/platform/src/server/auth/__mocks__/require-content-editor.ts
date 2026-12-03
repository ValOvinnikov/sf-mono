import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';

export const requireContentEditor = vi.fn(
  async (tenantId: string): Promise<TTenantMembershipContext> =>
    mockMembershipContext(mockReadyTenant({ id: tenantId })),
);

export const requireDashboardContentEditor = vi.fn(
  async (): Promise<TTenantMembershipContext> =>
    mockMembershipContext(mockReadyTenant()),
);
