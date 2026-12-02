import { useContentAssetTestDb } from '@shinefold/db/testing/content-assets/content-asset-test-db';
import {
  insertTestContentAsset,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import { deleteContentAssetForever } from './delete-content-asset-forever';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentAssetTestDb();

describe(deleteContentAssetForever, () => {
  it('deletes a trashed image and returns its file’s URL', async () => {
    const { id, url } = await insertTestContentAsset(db(), tenant().id, {
      deletedAt: MOCK_DELETED_AT,
    });

    const deletedUrl = await deleteContentAssetForever(tenant().id, id);

    expect(deletedUrl).toBe(url);
    await expect(readTestContentAssets(db(), tenant().id)).resolves.toEqual([]);
  });

  it('leaves an image outside the trash in place', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id);

    const deletedUrl = await deleteContentAssetForever(tenant().id, id);

    expect(deletedUrl).toBeUndefined();
    await expect(
      readTestContentAssets(db(), tenant().id),
    ).resolves.toHaveLength(1);
  });

  it('leaves another tenant’s trashed image in place', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const { id } = await insertTestContentAsset(db(), otherTenantId, {
      deletedAt: MOCK_DELETED_AT,
    });

    await expect(
      deleteContentAssetForever(tenant().id, id),
    ).resolves.toBeUndefined();
    await expect(
      readTestContentAssets(db(), otherTenantId),
    ).resolves.toHaveLength(1);
  });
});
