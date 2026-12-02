import * as schema from '@shinefold/db/schema';
import {
  insertTestContentAsset,
  MOCK_STARTER_IMAGE_URL,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { sumContentAssetStorageBytes } from './sum-content-asset-storage-bytes';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentAssets);
});

describe(sumContentAssetStorageBytes, () => {
  it('counts every uploaded file once, the trashed ones included', async () => {
    const live = await insertTestContentAsset(db(), tenant().id);
    const trashed = await insertTestContentAsset(db(), tenant().id, {
      deletedAt: MOCK_DELETED_AT,
    });

    await expect(sumContentAssetStorageBytes(tenant().id)).resolves.toBe(
      live.sizeBytes + trashed.sizeBytes,
    );
  });

  it('never counts the starter placeholder images', async () => {
    await insertTestContentAsset(db(), tenant().id, {
      url: MOCK_STARTER_IMAGE_URL,
    });

    await expect(sumContentAssetStorageBytes(tenant().id)).resolves.toBe(0);
  });

  it('never counts another tenant’s files', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentAsset(db(), otherTenantId);

    await expect(sumContentAssetStorageBytes(tenant().id)).resolves.toBe(0);
  });
});
