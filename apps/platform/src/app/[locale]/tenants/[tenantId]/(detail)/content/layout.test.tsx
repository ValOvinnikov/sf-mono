import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { renderWithIntl, screen } from '@platform/testing/custom-render';
import { MOCK_LAYOUT_CHILD } from '@platform/testing/layout/fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockCookies } from '@platform/testing/mock-cookies';
import {
  MOCK_OTHER_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

import TenantContentLayout from './layout';

vi.mock('@platform/server/auth/require-content-editor');

const params = Promise.resolve({ tenantId: MOCK_OTHER_TENANT_ID });

describe(TenantContentLayout, () => {
  it('404s whoever the content gate turns away', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(
      TenantContentLayout({ children: MOCK_LAYOUT_CHILD, params }),
    ).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  });

  it('gates the routed tenant and renders its page', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockMembershipContext(mockReadyTenant({ id: MOCK_OTHER_TENANT_ID })),
    );

    mockCookies({});
    renderWithIntl(
      await TenantContentLayout({ children: MOCK_LAYOUT_CHILD, params }),
    );
    const page = screen.getByText(MOCK_LAYOUT_CHILD);

    expect(page).toBeInTheDocument();
    expect(requireContentEditor).toHaveBeenCalledWith(MOCK_OTHER_TENANT_ID);
  });
});
