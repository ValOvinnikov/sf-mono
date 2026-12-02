import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadContentList } from '@platform/server/content-editor/load-content-list';
import {
  MOCK_LINK_TITLE,
  mockContentListPage,
  mockContentListQuery,
} from '@platform/testing/content-editor/fixtures';
import { screen } from '@platform/testing/custom-render';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { Mock } from 'vitest';

export const MOCK_LIST_TENANT = mockReadyTenant();

export const MOCK_LIST_SEARCH_PARAMS = { status: CONTENT_LIST_STATUS.DRAFT };

type TContentListPageCases = {
  gate: Mock<(...args: never[]) => Promise<TTenantMembershipContext>>;
  setup: (section?: string) => Promise<unknown>;
  listPath: string;
};

export const contentListPageCases = ({
  gate,
  setup,
  listPath,
}: TContentListPageCases) => {
  beforeEach(() => {
    gate.mockResolvedValue(mockMembershipContext(MOCK_LIST_TENANT));
    vi.mocked(loadContentList).mockResolvedValue(mockContentListPage());
  });

  it('404s whoever the content gate turns away', async () => {
    gate.mockRejectedValueOnce(new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND));

    await expect(setup()).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  });

  it.each([CONTENT_SECTION.TRASH, CONTENT_SECTION.SITE_DETAILS])(
    '404s %s, which has no list',
    async (section) => {
      await expect(setup(section)).rejects.toThrow(
        NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
      );
    },
  );

  it('lists the section filtered as the address asks', async () => {
    await setup();
    const row = screen.getByRole('link', { name: MOCK_LINK_TITLE });

    expect(loadContentList).toHaveBeenCalledExactlyOnceWith(MOCK_LIST_TENANT, {
      section: CONTENT_SECTION.LINKS,
      query: mockContentListQuery({ status: CONTENT_LIST_STATUS.DRAFT }),
      listPath,
      locale: LOCALE_ISO_CODES.EN,
    });
    expect(row).toBeInTheDocument();
  });
};
