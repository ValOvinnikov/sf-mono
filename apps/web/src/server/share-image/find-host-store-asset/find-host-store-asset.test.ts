import { faker } from '@faker-js/faker';
import { CONTENT_SOURCE } from '@shinefold/db/constants';
import {
  mockStoreAssetRow,
  mockStoreTenant,
} from '@shinefold/service/testing/store/fixtures';
import { createStoreDocumentSource } from '@web/server/content-store/store-document-source/store-document-source';
import { resolveRequestTenant } from '@web/server/tenant/request-tenant/request-tenant';
import {
  MOCK_TENANT_ID,
  MOCK_TENANT_SANITY_CONTEXT,
} from '@web/testing/shared/tenant/fixtures';

import { findHostStoreAsset } from './find-host-store-asset';

const { getTenantContentStoreMock } = vi.hoisted(() => ({
  getTenantContentStoreMock: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: {
    tenants: {
      getTenantContentStore: getTenantContentStoreMock,
      toTenantSanityCredentials: () => MOCK_TENANT_SANITY_CONTEXT,
    },
  },
}));
vi.mock('@web/server/tenant/request-tenant/request-tenant');
vi.mock(
  '@web/server/content-store/store-document-source/store-document-source',
);

faker.seed(8364);

const MOCK_CONTENT_VERSION = faker.number.int({ min: 1, max: 100 });
const MOCK_ASSET = mockStoreAssetRow();

describe(findHostStoreAsset, () => {
  beforeEach(() => {
    getTenantContentStoreMock.mockResolvedValue({
      contentSource: CONTENT_SOURCE.POSTGRES,
      contentVersion: MOCK_CONTENT_VERSION,
    });
    vi.mocked(createStoreDocumentSource).mockReturnValue(
      mockStoreTenant({ assets: [MOCK_ASSET] }).documentSource,
    );
  });

  it("finds one of the host tenant's own assets", async () => {
    expect(await findHostStoreAsset(MOCK_ASSET.id)).toEqual(MOCK_ASSET);
  });

  it('reads the document set at the current content version', async () => {
    await findHostStoreAsset(MOCK_ASSET.id);

    expect(createStoreDocumentSource).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_VERSION,
    );
  });

  it("finds nothing for an asset outside the tenant's set", async () => {
    expect(await findHostStoreAsset(faker.string.uuid())).toBeUndefined();
  });

  it('finds nothing for a host with no tenant', async () => {
    vi.mocked(resolveRequestTenant).mockResolvedValueOnce(undefined);

    expect(await findHostStoreAsset(MOCK_ASSET.id)).toBeUndefined();
  });

  it('finds nothing for a tenant whose content lives in Sanity', async () => {
    getTenantContentStoreMock.mockResolvedValueOnce({
      contentSource: CONTENT_SOURCE.SANITY,
      contentVersion: MOCK_CONTENT_VERSION,
    });

    expect(await findHostStoreAsset(MOCK_ASSET.id)).toBeUndefined();
  });
});
