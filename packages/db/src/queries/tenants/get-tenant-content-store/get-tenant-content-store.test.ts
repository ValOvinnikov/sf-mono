import { CONTENT_SOURCE } from '@shinefold/db/constants';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { MOCK_MISSING_TENANT_ID } from '@shinefold/db/testing/tenants/fixtures';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { getTenantContentStore } from './get-tenant-content-store';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

describe(getTenantContentStore, () => {
  it('reads an existing tenant from Sanity at version zero', async () => {
    const store = await getTenantContentStore(tenant().id);

    expect(store).toEqual({
      contentSource: CONTENT_SOURCE.SANITY,
      contentVersion: 0,
    });
  });

  it('returns undefined for a tenant id that does not exist', async () => {
    const store = await getTenantContentStore(MOCK_MISSING_TENANT_ID);

    expect(store).toBeUndefined();
  });
});
