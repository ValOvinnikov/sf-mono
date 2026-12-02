import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_OTHER_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

import TenantContentLayout from './layout';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  requireContentEditor: vi.fn(),
}));

const CHILD = 'content-child';
const params = Promise.resolve({ tenantId: MOCK_OTHER_TENANT_ID });

describe(TenantContentLayout, () => {
  it('404s whoever the content gate turns away', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(
      TenantContentLayout({ children: CHILD, params }),
    ).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  });

  it('gates the routed tenant and renders its page', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockMembershipContext(mockReadyTenant({ id: MOCK_OTHER_TENANT_ID })),
    );

    await expect(
      TenantContentLayout({ children: CHILD, params }),
    ).resolves.toBe(CHILD);
    expect(requireContentEditor).toHaveBeenCalledWith(MOCK_OTHER_TENANT_ID);
  });
});
