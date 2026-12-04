import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadContentList } from '@platform/server/content-editor/load-content-list';
import { MOCK_LINK_TITLE } from '@platform/testing/content-editor/fixtures';
import { mockContentListPage } from '@platform/testing/content-editor/list-page-fixtures';
import {
  MOCK_REDIRECT_SOURCE,
  mockRedirectListEntry,
} from '@platform/testing/content-editor/redirect-fixtures';
import { screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  mockMembership,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import type { Mock } from 'vitest';

type TContentListPageEditorCases = {
  gate: Mock<(...args: never[]) => Promise<TTenantMembershipContext>>;
  setup: (section?: string) => Promise<unknown>;
  tenant: TPlatformTenant;
};

const tEditor = makeEnTranslator('contentEditor');
const tList = makeEnTranslator('contentList');
const rowMenuName = (title: string) => ({
  name: tList('rowActionsLabel', { title }),
});

export const contentListPageEditorCases = ({
  gate,
  setup,
  tenant,
}: TContentListPageEditorCases) => {
  describe('for an editor', () => {
    beforeEach(() => {
      gate.mockResolvedValue(
        mockMembershipContext(
          tenant,
          mockMembership({
            tenantId: tenant.id,
            role: MEMBERSHIP_ROLE.EDITOR,
          }),
        ),
      );
    });

    it('says only the owner can change redirects, with no New or row menu', async () => {
      vi.mocked(loadContentList).mockResolvedValue(
        mockContentListPage({
          rows: [mockRedirectListEntry()],
          isMultilingual: false,
        }),
      );
      await setup(CONTENT_SECTION.REDIRECTS);
      const notice = screen.getByText(
        tEditor('ownerOnly.notice', {
          section: tEditor('ownerOnly.sections.REDIRECTS'),
        }),
      );
      const newRedirect = screen.queryByRole('button', {
        name: tEditor('sections.redirects.newAction'),
      });
      const rowMenu = screen.queryByRole(
        'button',
        rowMenuName(MOCK_REDIRECT_SOURCE),
      );

      expect(notice).toBeInTheDocument();
      expect(newRedirect).not.toBeInTheDocument();
      expect(rowMenu).not.toBeInTheDocument();
    });

    it('offers New and the row menu where an editor may change content', async () => {
      await setup();
      const newLink = screen.getByRole('button', {
        name: tEditor('sections.links.newAction'),
      });
      const rowMenu = screen.getByRole('button', rowMenuName(MOCK_LINK_TITLE));

      expect(newLink).toBeInTheDocument();
      expect(rowMenu).toBeInTheDocument();
    });
  });
};
