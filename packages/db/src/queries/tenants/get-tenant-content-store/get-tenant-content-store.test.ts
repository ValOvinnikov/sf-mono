import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { MOCK_SANITY_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import { MOCK_MISSING_TENANT_ID } from '@shinefold/db/testing/tenants/fixtures';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { getTenantContentStore } from './get-tenant-content-store';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db, MOCK_SANITY_CONTENT_STORE);

describe(getTenantContentStore, () => {
  it('reads an existing tenant from Sanity at version zero', async () => {
    const store = await getTenantContentStore(tenant().id);

    expect(store).toEqual(MOCK_SANITY_CONTENT_STORE);
  });

  it('returns undefined for a tenant id that does not exist', async () => {
    const store = await getTenantContentStore(MOCK_MISSING_TENANT_ID);

    expect(store).toBeUndefined();
  });
});
