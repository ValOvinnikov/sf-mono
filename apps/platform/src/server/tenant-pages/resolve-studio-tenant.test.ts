import {
  MOCK_POSTGRES_CONTENT_SOURCE,
  mockTenant,
} from '@platform/testing/tenants/fixtures';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';

import { resolveStudioTenant } from './resolve-studio-tenant';

describe(resolveStudioTenant, () => {
  it('passes through what the resolver returned for a Sanity site', async () => {
    const context = { tenant: mockTenant() };

    await expect(
      resolveStudioTenant(vi.fn().mockResolvedValue(context))(),
    ).resolves.toBe(context);
  });

  it('answers 404 for a site whose content is in Postgres', async () => {
    const context = { tenant: mockTenant(MOCK_POSTGRES_CONTENT_SOURCE) };

    await expect(
      resolveStudioTenant(vi.fn().mockResolvedValue(context))(),
    ).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  });
});
