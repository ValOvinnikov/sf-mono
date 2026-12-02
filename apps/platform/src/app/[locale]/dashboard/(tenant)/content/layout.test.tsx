import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

import DashboardContentLayout from './layout';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  requireDashboardContentEditor: vi.fn(),
}));

const CHILD = 'content-child';

describe(DashboardContentLayout, () => {
  it('404s whoever the content gate turns away', async () => {
    vi.mocked(requireDashboardContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(DashboardContentLayout({ children: CHILD })).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );
  });

  it('renders its page for a content editor', async () => {
    vi.mocked(requireDashboardContentEditor).mockResolvedValueOnce(
      mockMembershipContext(mockReadyTenant()),
    );

    await expect(DashboardContentLayout({ children: CHILD })).resolves.toBe(
      CHILD,
    );
  });
});
