import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { MOCK_MISSING_TENANT_ID } from '@shinefold/db/testing/tenants/fixtures';
import {
  readTestTenant,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';

import { raiseTenantContentVersion } from './raise-tenant-content-version';

vi.mock('@shinefold/db/client');

const SIMULTANEOUS_RAISES = 2;

const db = useQueryTestDb();
const tenant = useTestTenant(db);

describe(raiseTenantContentVersion, () => {
  it('raises the version of that tenant and no other', async () => {
    const otherTenant = await insertTestTenant(db());

    const version = await raiseTenantContentVersion(tenant().id);

    const other = await readTestTenant(db(), otherTenant.id);
    expect(version).toBe(tenant().contentVersion + 1);
    expect(other.contentVersion).toBe(otherTenant.contentVersion);
  });

  it('applies every one of several simultaneous raises', async () => {
    await Promise.all(
      Array.from({ length: SIMULTANEOUS_RAISES }, () =>
        raiseTenantContentVersion(tenant().id),
      ),
    );

    const { contentVersion } = await readTestTenant(db(), tenant().id);
    expect(contentVersion).toBe(tenant().contentVersion + SIMULTANEOUS_RAISES);
  });

  it('returns undefined for a tenant id that does not exist', async () => {
    const version = await raiseTenantContentVersion(MOCK_MISSING_TENANT_ID);

    expect(version).toBeUndefined();
  });
});
