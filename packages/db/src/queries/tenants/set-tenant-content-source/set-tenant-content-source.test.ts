import { CONTENT_SOURCE } from '@shinefold/db/constants';
import { MOCK_NOW, useFrozenClock } from '@shinefold/db/testing/frozen-clock';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { MOCK_SANITY_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import {
  readTestTenant,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';

import { setTenantContentSource } from './set-tenant-content-source';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
useFrozenClock();
const tenant = useTestTenant(db, MOCK_SANITY_CONTENT_STORE);

describe(setTenantContentSource, () => {
  it('records the content source, leaving every other column untouched', async () => {
    await setTenantContentSource(tenant().id, CONTENT_SOURCE.POSTGRES);

    const row = await readTestTenant(db(), tenant().id);
    expect(row).toEqual({
      ...tenant(),
      contentSource: CONTENT_SOURCE.POSTGRES,
      updatedAt: MOCK_NOW,
    });
  });
});
