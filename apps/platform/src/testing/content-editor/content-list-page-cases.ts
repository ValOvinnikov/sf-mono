import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LIST_STATUS } from '@platform/constants/content-list';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { loadContentList } from '@platform/server/content-editor/load-content-list';
import { loadContentTrashCount } from '@platform/server/content-editor/load-content-trash';
import { contentListPageEditorCases } from '@platform/testing/content-editor/content-list-page-editor-cases';
import { MOCK_LINK_TITLE } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_TRASH_COUNT,
  mockContentListQuery,
} from '@platform/testing/content-editor/list-fixtures';
import { mockContentListPage } from '@platform/testing/content-editor/list-page-fixtures';
import { screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import type { Mock } from 'vitest';

export const MOCK_LIST_TENANT = mockReadyTenant();

export const MOCK_LIST_SEARCH_PARAMS = { status: CONTENT_LIST_STATUS.DRAFT };

const MORE_LINK_NAME = { name: makeEnTranslator('navSections')('contentMore') };

type TContentListPageCases = {
  gate: Mock<(...args: never[]) => Promise<TTenantMembershipContext>>;
  setup: (section?: string) => Promise<unknown>;
  listPath: string;
  trashPath: string;
  morePath: string;
};

export const contentListPageCases = ({
  gate,
  setup,
  listPath,
  trashPath,
  morePath,
}: TContentListPageCases) => {
  beforeEach(() => {
    gate.mockResolvedValue(mockMembershipContext(MOCK_LIST_TENANT));
    vi.mocked(loadContentList).mockResolvedValue(mockContentListPage());
    vi.mocked(loadContentTrashCount).mockResolvedValue(MOCK_TRASH_COUNT);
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

    expect(loadContentList).toHaveBeenCalledExactlyOnceWith(
      MOCK_LIST_TENANT,
      {
        tenantId: MOCK_LIST_TENANT.id,
        section: CONTENT_SECTION.LINKS,
        listPath,
      },
      mockContentListQuery({ status: CONTENT_LIST_STATUS.DRAFT }),
      MOCK_LIST_TENANT.locale,
    );
    expect(row).toBeInTheDocument();
  });

  it('links to the trash with what it holds', async () => {
    await setup();

    expect(loadContentTrashCount).toHaveBeenCalledExactlyOnceWith(
      MOCK_LIST_TENANT.id,
    );
    expect(
      screen.getByRole('link', { name: new RegExp(String(MOCK_TRASH_COUNT)) }),
    ).toHaveAttribute('href', trashPath);
  });

  it('links back to More from a list that lives under it', async () => {
    await setup();
    const back = screen.getByRole('link', MORE_LINK_NAME);

    expect(back).toHaveAttribute('href', morePath);
  });

  it('offers no way back to More from a list in the main navigation', async () => {
    await setup(CONTENT_SECTION.POSTS);
    const back = screen.queryByRole('link', MORE_LINK_NAME);

    expect(back).not.toBeInTheDocument();
  });

  contentListPageEditorCases({ gate, setup, tenant: MOCK_LIST_TENANT });
};
