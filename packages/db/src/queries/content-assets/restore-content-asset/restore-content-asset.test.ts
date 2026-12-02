import { getContentAsset } from '@shinefold/db/queries/content-assets/get-content-asset';
import { useContentAssetTestDb } from '@shinefold/db/testing/content-assets/content-asset-test-db';
import {
  insertTestContentAsset,
  MOCK_ALT_TEXT,
  MOCK_FOCAL_POINT,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestTenant,
  insertTestUser,
} from '@shinefold/db/testing/fixtures';

import { restoreContentAsset } from './restore-content-asset';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentAssetTestDb();

describe(restoreContentAsset, () => {
  it('brings a trashed image back to Media with its alt text and focal point', async () => {
    const { id: deletedBy } = await insertTestUser(db());
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      altText: MOCK_ALT_TEXT,
      focalX: MOCK_FOCAL_POINT.x,
      focalY: MOCK_FOCAL_POINT.y,
      deletedAt: MOCK_DELETED_AT,
      deletedBy,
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

  it('refuses an image outside the trash', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id);

    await expect(restoreContentAsset(tenant().id, id)).resolves.toBe(false);
  });

  it('refuses another tenant’s trashed image', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const { id } = await insertTestContentAsset(db(), otherTenantId, {
      deletedAt: MOCK_DELETED_AT,
    });

    await expect(restoreContentAsset(tenant().id, id)).resolves.toBe(false);
  });
});
