import { CONTENT_SECTION } from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

import DashboardContentMorePage from './page';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  requireDashboardContentEditor: vi.fn(),
}));

const setup = customRenderAsync(DashboardContentMorePage, {});

describe(`<${DashboardContentMorePage.name}/>`, () => {
  it('404s whoever the content gate turns away', async () => {
    vi.mocked(requireDashboardContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(setup()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  });

  it('links each section to its dashboard page', async () => {
    vi.mocked(requireDashboardContentEditor).mockResolvedValueOnce(
      mockMembershipContext(mockReadyTenant()),
    );
    await setup();

    const topicsLink = screen.getByRole('link', {
      name: new RegExp(messages.contentEditor.sections.topics.name),
    });

    expect(topicsLink).toHaveAttribute(
      'href',
      adminRoutes.dashboardContent(CONTENT_SECTION.TOPICS),
    );
  });
});
