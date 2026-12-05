import en from '@platform/i18n/messages/en.json';
import { auth } from '@platform/server/auth/auth';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import { mockMembershipWithTenant } from '@platform/testing/memberships/membership-with-tenant';
import { mockDbConstants } from '@platform/testing/mock-db-constants';
import { MOCK_TENANT_ID, mockTenant } from '@platform/testing/tenants/fixtures';
import { noEntitlementGrantQueries } from '@platform/testing/tenants/no-entitlement-grant-queries';
import { withinPlanPageAccessQueries } from '@platform/testing/tenants/within-plan-page-access-queries';
import { adminRoutes } from '@platform/utils/routes/routes';
import {
  LOCALE_ISO_CODES,
  NEXT_NAVIGATION_ERROR,
  type TMaybeNull,
} from '@shinefold/config';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import { redirect } from 'next/navigation';
import type { Session } from 'next-auth';

import DashboardLookPage from './page';

const { listMembershipsWithTenantsForUserMock, getSiteConfigMock } = vi.hoisted(
  () => ({
    listMembershipsWithTenantsForUserMock: vi.fn(),
    getSiteConfigMock: vi.fn(),
  }),
);

vi.mock('@platform/server/auth/auth');

vi.mock('@platform/server/settings-features/get-enabled-capabilities');

vi.mock('@shinefold/db', async () => ({
  ...(await mockDbConstants()),
  queries: {
    ...noEntitlementGrantQueries(),
    ...withinPlanPageAccessQueries(),
    memberships: {
      listMembershipsWithTenantsForUser: listMembershipsWithTenantsForUserMock,
    },
    tenants: {
      selectLiveLocalesWithin: vi.fn(() => [LOCALE_ISO_CODES.EN]),
    },
    admins: { getAdminByUserId: vi.fn() },
    siteConfig: { getSiteConfig: getSiteConfigMock },
  },
}));

vi.mock('@platform/utils/env/env');

const authMock = vi.mocked<() => Promise<TMaybeNull<Partial<Session>>>>(auth);

const setup = customRenderAsync(DashboardLookPage, {});

describe(`<${DashboardLookPage.name}/>`, () => {
  beforeEach(() => {
    listMembershipsWithTenantsForUserMock.mockResolvedValue([
      mockMembershipWithTenant(),
    ]);
  });

  it('redirects a signed-out visitor to sign-in', async () => {
    authMock.mockResolvedValueOnce(null);

    await expect(setup()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_REDIRECT);

    expect(redirect).toHaveBeenCalledWith(adminRoutes.signIn());
    expect(getSiteConfigMock).not.toHaveBeenCalled();
  });

  it("renders the session tenant's Look settings", async () => {
    await setup();

    const heading = screen.getByRole('heading', { name: en.lookForm.heading });

    expect(heading).toBeVisible();
    expect(getSiteConfigMock).toHaveBeenCalledWith(MOCK_TENANT_ID);
  });

  it('turns an editor away with the not-found page', async () => {
    listMembershipsWithTenantsForUserMock.mockResolvedValue([
      mockMembershipWithTenant(mockTenant(), MEMBERSHIP_ROLE.EDITOR),
    ]);

    await expect(setup()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);

    expect(getSiteConfigMock).not.toHaveBeenCalled();
  });
});
