import { CONTENT_SECTION } from '@platform/constants/content-editor';
import messages from '@platform/i18n/messages/en.json';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { loadMoreSectionCounts } from '@platform/server/content-editor/load-more-section-counts';
import { customRenderAsync, screen } from '@platform/testing/custom-render';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_OTHER_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

import TenantContentMorePage from './page';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content/resolve-content-language-state');
vi.mock('@platform/server/content-editor/load-more-section-counts');

const setup = customRenderAsync(TenantContentMorePage, {
  params: Promise.resolve({ tenantId: MOCK_OTHER_TENANT_ID }),
  searchParams: Promise.resolve({}),
});

describe(`<${TenantContentMorePage.name}/>`, () => {
  it('404s whoever the content gate turns away', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(setup()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
    expect(requireContentEditor).toHaveBeenCalledWith(MOCK_OTHER_TENANT_ID);
    expect(loadMoreSectionCounts).not.toHaveBeenCalled();
  });

  describe('for a content editor', () => {
    beforeEach(async () => {
      vi.mocked(requireContentEditor).mockResolvedValueOnce(
        mockMembershipContext(mockReadyTenant({ id: MOCK_OTHER_TENANT_ID })),
      );
      await setup();
    });

    it("links each section to the routed tenant's page", () => {
      const trashLink = screen.getByRole('link', {
        name: new RegExp(messages.contentEditor.sections.trash.name),
      });

      expect(trashLink).toHaveAttribute(
        'href',
        adminRoutes.tenantContent(MOCK_OTHER_TENANT_ID, CONTENT_SECTION.TRASH),
      );
    });

    it("counts the routed tenant's sections once", () => {
      expect(loadMoreSectionCounts).toHaveBeenCalledExactlyOnceWith(
        MOCK_OTHER_TENANT_ID,
      );
    });
  });
});
