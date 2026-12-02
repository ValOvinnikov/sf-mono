import { MEDIA_SORT } from '@shinefold/config/constants';
import { listContentAssetsPage } from '@shinefold/db/queries/content-assets/list-content-assets-page';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentAssetUpload,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import {
  insertTestTenant,
  insertTestUser,
} from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import {
  CONTENT_ASSET_ID_PREFIX,
  recordContentAsset,
} from './record-content-asset';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const firstPage = {
  search: '',
  sort: MEDIA_SORT.NEWEST,
  page: 1,
  pageSize: 10,
};

afterEach(async () => {
  await db().delete(schema.contentAssets);
  await db().delete(schema.users);
});

describe(recordContentAsset, () => {
  it('stores the upload for the tenant and returns it', async () => {
    const { id: createdBy } = await insertTestUser(db());
    const upload = buildTestContentAssetUpload({ createdBy });

    const recorded = await recordContentAsset(tenant().id, upload);

    expect(recorded).toMatchObject(upload);
    expect(recorded.id.startsWith(CONTENT_ASSET_ID_PREFIX)).toBe(true);
    await expect(readTestContentAssets(db(), tenant().id)).resolves.toEqual([
      recorded,
    ]);
  });

  it('gives every upload its own id', async () => {
    const first = await recordContentAsset(
      tenant().id,
      buildTestContentAssetUpload(),
    );
    const second = await recordContentAsset(
      tenant().id,
      buildTestContentAssetUpload(),
    );

    expect(second.id).not.toBe(first.id);
  });

  it('lists the upload in Media for its tenant and never for another', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());

    const { id } = await recordContentAsset(
      tenant().id,
      buildTestContentAssetUpload(),
    );

    const ownPage = await listContentAssetsPage(tenant().id, firstPage);
    const otherPage = await listContentAssetsPage(otherTenantId, firstPage);
    expect(ownPage.rows.map((row) => row.id)).toEqual([id]);
    expect(otherPage).toEqual({ rows: [], total: 0 });
  });
});
