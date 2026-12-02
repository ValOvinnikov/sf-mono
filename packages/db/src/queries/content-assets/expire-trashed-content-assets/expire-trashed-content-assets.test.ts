import { useContentAssetTestDb } from '@shinefold/db/testing/content-assets/content-asset-test-db';
import {
  insertTestContentAsset,
  MOCK_STARTER_IMAGE_URL,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import {
  MOCK_TRASH_CUTOFF,
  MOCK_TRASHED_AFTER_CUTOFF,
  MOCK_TRASHED_BEFORE_CUTOFF,
} from '@shinefold/db/testing/trash-expiry';

import { expireTrashedContentAssets } from './expire-trashed-content-assets';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentAssetTestDb();

const MOCK_TRASHED_BEFORE_CUTOFF_STATE = {
  deletedAt: MOCK_TRASHED_BEFORE_CUTOFF,
};
let otherTenantId: string;

beforeEach(async () => {
  ({ id: otherTenantId } = await insertTestTenant(db()));
});

describe(expireTrashedContentAssets, () => {
  it('deletes images trashed before the cutoff in every tenant and returns their files’ URLs', async () => {
    const own = await insertTestContentAsset(
      db(),
      tenant().id,
      MOCK_TRASHED_BEFORE_CUTOFF_STATE,
    );
    const other = await insertTestContentAsset(
      db(),
      otherTenantId,
      MOCK_TRASHED_BEFORE_CUTOFF_STATE,
    );
    await insertTestContentAsset(db(), tenant().id, {
      ...MOCK_TRASHED_BEFORE_CUTOFF_STATE,
      url: MOCK_STARTER_IMAGE_URL,
    });

    const expiredUrls = await expireTrashedContentAssets(MOCK_TRASH_CUTOFF);

    expect(expiredUrls).toEqual(expect.arrayContaining([own.url, other.url]));
    expect(expiredUrls).toHaveLength(2);
    await expect(readTestContentAssets(db(), tenant().id)).resolves.toEqual([]);
    await expect(readTestContentAssets(db(), otherTenantId)).resolves.toEqual(
      [],
    );
  });

  it('keeps images trashed after the cutoff and live ones', async () => {
    await insertTestContentAsset(db(), tenant().id, {
      deletedAt: MOCK_TRASHED_AFTER_CUTOFF,
    });
    await insertTestContentAsset(db(), otherTenantId);

    await expect(
      expireTrashedContentAssets(MOCK_TRASH_CUTOFF),
    ).resolves.toEqual([]);
  });
});
