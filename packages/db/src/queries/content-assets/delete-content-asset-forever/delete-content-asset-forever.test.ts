import { useContentAssetTestDb } from '@shinefold/db/testing/content-assets/content-asset-test-db';
import {
  insertTestContentAsset,
  MOCK_STARTER_IMAGE_URL,
  MOCK_TRASHED_ASSET_STATE,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import { deleteContentAssetForever } from './delete-content-asset-forever';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentAssetTestDb();

describe(deleteContentAssetForever, () => {
  it('deletes a trashed image and returns its file’s URL', async () => {
    const { id, url } = await insertTestContentAsset(
      db(),
      tenant().id,
      MOCK_TRASHED_ASSET_STATE,
    );

    const deleted = await deleteContentAssetForever(tenant().id, id);

    expect(deleted).toEqual({ fileUrl: url });
    await expect(readTestContentAssets(db(), tenant().id)).resolves.toEqual([]);
  });

  it('deletes a trashed starter placeholder with no file to delete', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      ...MOCK_TRASHED_ASSET_STATE,
      url: MOCK_STARTER_IMAGE_URL,
    });

    const deleted = await deleteContentAssetForever(tenant().id, id);

    expect(deleted).toEqual({ fileUrl: undefined });
    await expect(readTestContentAssets(db(), tenant().id)).resolves.toEqual([]);
  });

  it('leaves an image outside the trash in place', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id);

    const deleted = await deleteContentAssetForever(tenant().id, id);

    expect(deleted).toBeUndefined();
    await expect(
      readTestContentAssets(db(), tenant().id),
    ).resolves.toHaveLength(1);
  });

  it('leaves another tenant’s trashed image in place', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const { id } = await insertTestContentAsset(
      db(),
      otherTenantId,
      MOCK_TRASHED_ASSET_STATE,
    );

    await expect(
      deleteContentAssetForever(tenant().id, id),
    ).resolves.toBeUndefined();
    await expect(
      readTestContentAssets(db(), otherTenantId),
    ).resolves.toHaveLength(1);
  });
});
