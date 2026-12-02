import { faker } from '@faker-js/faker';
import { queries } from '@shinefold/db';
import { mockTenantSanityCredentials } from '@shinefold/db/testing/tenant-sanity-credentials/fixtures';
import { MOCK_POSTGRES_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import { isTenantStoreContext } from '@shinefold/service';
import { createStoreDocumentSource } from '@web/server/content-store/store-document-source/store-document-source';
import {
  MOCK_TENANT_ID,
  mockTenant,
} from '@web/testing/shared/tenant/fixtures';

import { toHostTenantContentContext } from './to-host-tenant-content-context';

faker.seed(8358);

vi.mock(
  '@shinefold/db',
  () => import('@web/testing/server/tenant/tenant-resolution-db'),
);
vi.mock(
  '@web/server/content-store/store-document-source/store-document-source',
);

const MOCK_CACHED_VERSION = faker.number.int({ min: 1, max: 50 });
const MOCK_FRESH_VERSION = faker.number.int({ min: 51, max: 100 });
const MOCK_CREDENTIALS = mockTenantSanityCredentials();
const MOCK_STORE_TENANT = mockTenant({
  ...MOCK_POSTGRES_CONTENT_STORE,
  contentVersion: MOCK_CACHED_VERSION,
});

const getTenantContentStoreMock = vi.mocked(
  queries.tenants.getTenantContentStore,
);

describe(toHostTenantContentContext, () => {
  it("reads a Sanity tenant from its project's credentials without a version read", async () => {
    vi.mocked(queries.tenants.toTenantSanityCredentials).mockReturnValue(
      MOCK_CREDENTIALS,
    );

    expect(await toHostTenantContentContext(mockTenant())).toEqual(
      MOCK_CREDENTIALS,
    );
    expect(getTenantContentStoreMock).not.toHaveBeenCalled();
  });

  it('reads a Postgres tenant at its current content version, not the cached one', async () => {
    getTenantContentStoreMock.mockResolvedValue({
      ...MOCK_POSTGRES_CONTENT_STORE,
      contentVersion: MOCK_FRESH_VERSION,
    });

    const context = await toHostTenantContentContext(MOCK_STORE_TENANT);

    assert(context && isTenantStoreContext(context));
    expect(context.tenantId).toBe(MOCK_TENANT_ID);
    expect(getTenantContentStoreMock).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
    );
    expect(createStoreDocumentSource).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_FRESH_VERSION,
    );
  });

  it('has no context for a Postgres tenant no longer stored', async () => {
    getTenantContentStoreMock.mockResolvedValue(undefined);

    expect(await toHostTenantContentContext(MOCK_STORE_TENANT)).toBeUndefined();
  });
});
