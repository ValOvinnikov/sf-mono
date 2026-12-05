import { CONTENT_LIST_PAGE_SIZE } from '@platform/constants/content-list';
import { loadContentTrash } from '@platform/server/content-editor/load-content-trash';
import { mockContentTrashRow } from '@platform/testing/content-editor/trash-fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockReadyTenant } from '@platform/testing/tenants/fixtures';
import { adminRoutes } from '@platform/utils/routes/routes';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import { redirect } from 'next/navigation';

import { ContentTrashPage } from './content-trash-page';

vi.mock('@platform/server/content-editor/load-content-trash');

describe(ContentTrashPage, () => {
  it('sends a page past the end to the last page', async () => {
    vi.mocked(loadContentTrash).mockResolvedValue(
      Array.from({ length: CONTENT_LIST_PAGE_SIZE + 1 }, (_, index) =>
        mockContentTrashRow({ id: String(index) }),
      ),
    );

    await expect(
      ContentTrashPage({
        context: mockMembershipContext(mockReadyTenant()),
        paging: { page: 9, pageHref: adminRoutes.dashboardContentTrash },
      }),
    ).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_REDIRECT);

    expect(redirect).toHaveBeenCalledWith(adminRoutes.dashboardContentTrash(2));
  });
});
