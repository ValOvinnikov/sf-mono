import { getContentAsset } from '@shinefold/db/queries/content-assets/get-content-asset';
import { MOCK_ALT_TEXT } from '@shinefold/db/testing/content-assets/alt-text-fixtures';
import { useContentAssetTestDb } from '@shinefold/db/testing/content-assets/content-asset-test-db';
import {
  insertTestContentAsset,
  MOCK_FOCAL_POINT,
  MOCK_TRASHED_ASSET_STATE,
} from '@shinefold/db/testing/content-assets/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { readTestTenant } from '@shinefold/db/testing/test-tenant';

import { restoreContentAsset } from './restore-content-asset';

vi.mock('@shinefold/db/client');

const { db, tenant, editor } = useContentAssetTestDb();

describe(restoreContentAsset, () => {
  it('brings a trashed image back to Media with its alt text and focal point', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      ...MOCK_TRASHED_ASSET_STATE,
      altText: MOCK_ALT_TEXT,
      focalX: MOCK_FOCAL_POINT.x,
      focalY: MOCK_FOCAL_POINT.y,
      deletedBy: editor().id,
    });

    const isRestored = await restoreContentAsset(tenant().id, id);

    expect(isRestored).toBe(true);
    await expect(getContentAsset(tenant().id, id)).resolves.toMatchObject({
      altText: MOCK_ALT_TEXT,
      focalX: MOCK_FOCAL_POINT.x,
      focalY: MOCK_FOCAL_POINT.y,
      deletedAt: null,
      deletedBy: null,
    });
  });

  it('raises the content version so pages using the image render it again', async () => {
    const { id } = await insertTestContentAsset(
      db(),
      tenant().id,
      MOCK_TRASHED_ASSET_STATE,
    );

    await restoreContentAsset(tenant().id, id);

    const { contentVersion } = await readTestTenant(db(), tenant().id);
    expect(contentVersion).toBe(tenant().contentVersion + 1);
  });

  it('refuses an image outside the trash and leaves the content version unchanged', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id);

    const isRestored = await restoreContentAsset(tenant().id, id);

    const { contentVersion } = await readTestTenant(db(), tenant().id);
    expect(isRestored).toBe(false);
    expect(contentVersion).toBe(tenant().contentVersion);
  });

  it('refuses another tenant’s trashed image', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const { id } = await insertTestContentAsset(
      db(),
      otherTenantId,
      MOCK_TRASHED_ASSET_STATE,
    );

    await expect(restoreContentAsset(tenant().id, id)).resolves.toBe(false);
  });
});
