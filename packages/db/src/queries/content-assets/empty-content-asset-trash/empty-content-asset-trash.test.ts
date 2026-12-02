import { useContentAssetTestDb } from '@shinefold/db/testing/content-assets/content-asset-test-db';
import {
  insertTestContentAsset,
  MOCK_STARTER_IMAGE_URL,
  MOCK_TRASHED_ASSET_STATE,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import { emptyContentAssetTrash } from './empty-content-asset-trash';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentAssetTestDb();

describe(emptyContentAssetTrash, () => {
  it('deletes every trashed image of the tenant and returns their files’ URLs', async () => {
    const first = await insertTestContentAsset(
      db(),
      tenant().id,
      MOCK_TRASHED_ASSET_STATE,
    );
    const second = await insertTestContentAsset(
      db(),
      tenant().id,
      MOCK_TRASHED_ASSET_STATE,
    );
    await insertTestContentAsset(db(), tenant().id, {
      ...MOCK_TRASHED_ASSET_STATE,
      url: MOCK_STARTER_IMAGE_URL,
    });
    const live = await insertTestContentAsset(db(), tenant().id);

    const deletedUrls = await emptyContentAssetTrash(tenant().id);

    expect(deletedUrls).toEqual(
      expect.arrayContaining([first.url, second.url]),
    );
    expect(deletedUrls).toHaveLength(2);
    const remaining = await readTestContentAssets(db(), tenant().id);
    expect(remaining.map(({ id }) => id)).toEqual([live.id]);
  });

  it('deletes none of another tenant’s trashed images', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentAsset(db(), otherTenantId, MOCK_TRASHED_ASSET_STATE);

    await expect(emptyContentAssetTrash(tenant().id)).resolves.toEqual([]);
    await expect(
      readTestContentAssets(db(), otherTenantId),
    ).resolves.toHaveLength(1);
  });
});
