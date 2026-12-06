import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { renderWithIntl, screen } from '@platform/testing/custom-render';
import { MOCK_LAYOUT_CHILD } from '@platform/testing/layout/fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockCookies } from '@platform/testing/mock-cookies';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

import DashboardContentLayout from './layout';

vi.mock('@platform/server/auth/require-content-editor');

describe(DashboardContentLayout, () => {
  it('404s whoever the content gate turns away', async () => {
    vi.mocked(requireDashboardContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(
      DashboardContentLayout({ children: MOCK_LAYOUT_CHILD }),
    ).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  });

  it('renders its page for a content editor', async () => {
    vi.mocked(requireDashboardContentEditor).mockResolvedValueOnce(
      mockMembershipContext(mockReadyTenant()),
    );

    mockCookies({});
    renderWithIntl(
      await DashboardContentLayout({ children: MOCK_LAYOUT_CHILD }),
    );
    const page = screen.getByText(MOCK_LAYOUT_CHILD);

    expect(page).toBeInTheDocument();
  });
});
