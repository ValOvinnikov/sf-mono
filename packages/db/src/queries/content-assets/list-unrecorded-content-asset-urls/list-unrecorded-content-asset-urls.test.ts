import { useContentAssetTestDb } from '@shinefold/db/testing/content-assets/content-asset-test-db';
import {
  insertTestContentAsset,
  MOCK_TRASHED_ASSET_STATE,
} from '@shinefold/db/testing/content-assets/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';

import { listUnrecordedContentAssetUrls } from './list-unrecorded-content-asset-urls';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentAssetTestDb();

const UNRECORDED_URL = createMockFaker(84471).internet.url();

describe(listUnrecordedContentAssetUrls, () => {
  it('returns only the files no asset row of any tenant holds, trashed rows included', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const live = await insertTestContentAsset(db(), tenant().id);
    const trashed = await insertTestContentAsset(
      db(),
      tenant().id,
      MOCK_TRASHED_ASSET_STATE,
    );
    const other = await insertTestContentAsset(db(), otherTenantId);

    await expect(
      listUnrecordedContentAssetUrls([
        live.url,
        UNRECORDED_URL,
        trashed.url,
        other.url,
      ]),
    ).resolves.toEqual([UNRECORDED_URL]);
  });

  it('never returns a recorded file passed more than once, and an unrecorded one only once', async () => {
    const { url } = await insertTestContentAsset(db(), tenant().id);

    await expect(
      listUnrecordedContentAssetUrls([
        url,
        UNRECORDED_URL,
        url,
        UNRECORDED_URL,
      ]),
    ).resolves.toEqual([UNRECORDED_URL]);
  });

  it('returns nothing for no files', async () => {
    await expect(listUnrecordedContentAssetUrls([])).resolves.toEqual([]);
  });
});
