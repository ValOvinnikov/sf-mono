import { CONTENT_SECTION } from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import { requireDashboardContentEditor } from '@platform/server/auth/require-content-editor';
import { resolveContentLanguageTag } from '@platform/server/content/resolve-content-language-state';
import { DUTCH_QUERY } from '@platform/testing/content-editor/content-language-fixtures';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import { LOCALE_BCP47_TAGS } from '@shinefold/config/constants';

import DashboardContentMorePage from './page';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content/resolve-content-language-state');
vi.mock('@platform/server/content-editor/load-more-section-counts');

const setup = customRenderAsync(DashboardContentMorePage, {
  searchParams: Promise.resolve({}),
});

describe(`<${DashboardContentMorePage.name}/>`, () => {
  it('404s whoever the content gate turns away', async () => {
    vi.mocked(requireDashboardContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(setup()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  });

  describe('for a content editor', () => {
    const TOPICS_HREF = adminRoutes.dashboardContent(CONTENT_SECTION.TOPICS);
    const getTopicsLink = () =>
      screen.getByRole('link', {
        name: new RegExp(messages.contentEditor.sections.topics.name),
      });

    beforeEach(() => {
      vi.mocked(requireDashboardContentEditor).mockResolvedValueOnce(
        mockMembershipContext(mockReadyTenant()),
      );
    });

    it('links each section to its dashboard page', async () => {
      await setup();

      const topicsLink = getTopicsLink();

      expect(topicsLink).toHaveAttribute('href', TOPICS_HREF);
    });

    it('keeps the chosen language on each section link', async () => {
      vi.mocked(resolveContentLanguageTag).mockReturnValueOnce(
        LOCALE_BCP47_TAGS.NL,
      );
      await setup();

      const topicsLink = getTopicsLink();

      expect(topicsLink).toHaveAttribute(
        'href',
        `${TOPICS_HREF}?${DUTCH_QUERY}`,
      );
    });
  });
});
