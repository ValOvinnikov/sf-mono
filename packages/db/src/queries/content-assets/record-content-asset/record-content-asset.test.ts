import { CONTENT_ASSET_ID_PREFIX } from '@shinefold/db/queries/content-assets/content-asset-id';
import { listContentAssetsByIds } from '@shinefold/db/queries/content-assets/list-content-assets-by-ids';
import { listContentAssetsPage } from '@shinefold/db/queries/content-assets/list-content-assets-page';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentAssetUpload,
  MOCK_MEDIA_FIRST_PAGE,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import {
  insertTestTenant,
  insertTestUser,
} from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { recordContentAsset } from './record-content-asset';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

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

  describe('beside another tenant', () => {
    let otherTenantId: string;

    beforeEach(async () => {
      ({ id: otherTenantId } = await insertTestTenant(db()));
    });

    it('lists the upload in Media for its tenant and never for another', async () => {
      const { id } = await recordContentAsset(
        tenant().id,
        buildTestContentAssetUpload(),
      );

      const ownPage = await listContentAssetsPage(
        tenant().id,
        MOCK_MEDIA_FIRST_PAGE,
      );
      const otherPage = await listContentAssetsPage(
        otherTenantId,
        MOCK_MEDIA_FIRST_PAGE,
      );
      expect(ownPage.rows.map((row) => row.id)).toEqual([id]);
      expect(otherPage).toEqual({ rows: [], total: 0 });
    });

    it('is fetched by its id for its tenant and never for another', async () => {
      const recorded = await recordContentAsset(
        tenant().id,
        buildTestContentAssetUpload(),
      );

      await expect(
        listContentAssetsByIds(tenant().id, [recorded.id]),
      ).resolves.toEqual([recorded]);
      await expect(
        listContentAssetsByIds(otherTenantId, [recorded.id]),
      ).resolves.toEqual([]);
    });
  });
});
