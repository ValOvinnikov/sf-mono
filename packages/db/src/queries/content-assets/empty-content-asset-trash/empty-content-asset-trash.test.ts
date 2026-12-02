import { useContentAssetTestDb } from '@shinefold/db/testing/content-assets/content-asset-test-db';
import {
  insertTestContentAsset,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import { emptyContentAssetTrash } from './empty-content-asset-trash';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentAssetTestDb();

const TRASHED = { deletedAt: MOCK_DELETED_AT };

describe(emptyContentAssetTrash, () => {
  it('deletes every trashed image of the tenant and returns their URLs', async () => {
    const first = await insertTestContentAsset(db(), tenant().id, TRASHED);
    const second = await insertTestContentAsset(db(), tenant().id, TRASHED);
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
    await insertTestContentAsset(db(), otherTenantId, TRASHED);

    await expect(emptyContentAssetTrash(tenant().id)).resolves.toEqual([]);
    await expect(
      readTestContentAssets(db(), otherTenantId),
    ).resolves.toHaveLength(1);
  });
});
