import { buildVirtualAdminMembership } from '@platform/server/auth/build-virtual-admin-membership';
import { requireTenantMembership } from '@platform/server/auth/require-tenant-membership';
import { resolveDashboardTenant } from '@platform/server/auth/resolve-dashboard-tenant';
import { mockAdmin } from '@platform/testing/admins/fixtures';
import {
  mockMembership,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_POSTGRES_CONTENT_SOURCE,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import {
  CONTENT_SOURCE,
  MEMBERSHIP_ROLE,
  type TMembershipRole,
} from '@shinefold/db/constants';

import {
  requireContentEditor,
  requireDashboardContentEditor,
} from './require-content-editor';

vi.mock('@platform/server/auth/require-tenant-membership');
vi.mock('@platform/server/auth/resolve-dashboard-tenant', () => ({
  resolveDashboardTenant: vi.fn(),
}));

const postgresTenant = mockReadyTenant({
  id: MOCK_TENANT_ID,
  ...MOCK_POSTGRES_CONTENT_SOURCE,
});

const withMembershipRole = (role: TMembershipRole) =>
  vi
    .mocked(requireTenantMembership)
    .mockResolvedValueOnce(
      mockMembershipContext(
        postgresTenant,
        mockMembership({ tenantId: MOCK_TENANT_ID, role }),
      ),
    );

describe(requireContentEditor, () => {
  it('passes on the failure of the membership gate', async () => {
    vi.mocked(requireTenantMembership).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(requireContentEditor(MOCK_TENANT_ID)).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );
  });

  it('404s for a reader of a Postgres site', async () => {
    withMembershipRole(MEMBERSHIP_ROLE.READER);

    await expect(requireContentEditor(MOCK_TENANT_ID)).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );
  });

  it('404s for the owner of a Sanity site', async () => {
    vi.mocked(requireTenantMembership).mockResolvedValueOnce(
      mockMembershipContext(
        mockReadyTenant({
          id: MOCK_TENANT_ID,
          contentSource: CONTENT_SOURCE.SANITY,
        }),
      ),
    );

    await expect(requireContentEditor(MOCK_TENANT_ID)).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );
  });

  it.each([MEMBERSHIP_ROLE.OWNER, MEMBERSHIP_ROLE.EDITOR])(
    'admits the %s of a Postgres site',
    async (role) => {
      withMembershipRole(role);

      const { membership } = await requireContentEditor(MOCK_TENANT_ID);

      expect(membership.role).toBe(role);
    },
  );

  it('admits an operator on a Postgres site through a virtual membership', async () => {
    vi.mocked(requireTenantMembership).mockResolvedValueOnce(
      mockMembershipContext(
        postgresTenant,
        buildVirtualAdminMembership(mockAdmin().userId, MOCK_TENANT_ID),
      ),
    );

    const { viewer } = await requireContentEditor(MOCK_TENANT_ID);

    expect(viewer.isOperator).toBe(true);
  });
});

const dashboardContext = (role: TMembershipRole) => ({
  ...mockMembershipContext(
    postgresTenant,
    mockMembership({ tenantId: MOCK_TENANT_ID, role }),
  ),
  tenants: [],
});

describe(requireDashboardContentEditor, () => {
  it('admits a dashboard editor without reading the membership again', async () => {
    vi.mocked(resolveDashboardTenant).mockResolvedValueOnce(
      dashboardContext(MEMBERSHIP_ROLE.EDITOR),
    );

    const { tenant } = await requireDashboardContentEditor();

    expect(tenant.id).toBe(MOCK_TENANT_ID);
    expect(requireTenantMembership).not.toHaveBeenCalled();
  });

  it("404s a reader of the dashboard's tenant", async () => {
    vi.mocked(resolveDashboardTenant).mockResolvedValueOnce(
      dashboardContext(MEMBERSHIP_ROLE.READER),
    );

    await expect(requireDashboardContentEditor()).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );
  });
});
