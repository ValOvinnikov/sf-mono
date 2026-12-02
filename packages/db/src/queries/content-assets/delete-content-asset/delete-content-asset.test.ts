import { createContentAssetIfMissing } from '@shinefold/db/queries/content-assets/create-content-asset-if-missing';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentAsset,
  MOCK_CONTENT_ASSET_ID,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { deleteContentAsset } from './delete-content-asset';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentAssets);
});

describe(deleteContentAsset, () => {
  it('deletes the tenant’s asset', async () => {
    await createContentAssetIfMissing(tenant().id, buildTestContentAsset());

    const isDeleted = await deleteContentAsset(
      tenant().id,
      MOCK_CONTENT_ASSET_ID,
    );

    expect(isDeleted).toBe(true);
    await expect(readTestContentAssets(db(), tenant().id)).resolves.toEqual([]);
  });

  it('leaves an asset with the same id for another tenant in place', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await createContentAssetIfMissing(otherTenantId, buildTestContentAsset());

    const isDeleted = await deleteContentAsset(
      tenant().id,
      MOCK_CONTENT_ASSET_ID,
    );

    expect(isDeleted).toBe(false);
    await expect(
      readTestContentAssets(db(), otherTenantId),
    ).resolves.toHaveLength(1);
  });
});
