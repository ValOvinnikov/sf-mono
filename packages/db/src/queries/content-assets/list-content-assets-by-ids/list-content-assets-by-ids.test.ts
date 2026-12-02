import { getDb } from '@shinefold/db/client';
import { createContentAssetIfMissing } from '@shinefold/db/queries/content-assets/create-content-asset-if-missing';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentAsset,
  MOCK_CONTENT_ASSET_ID,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { listContentAssetsByIds } from './list-content-assets-by-ids';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentAssets);
});

describe(listContentAssetsByIds, () => {
  describe('with an asset stored', () => {
    const asset = buildTestContentAsset();

    beforeEach(async () => {
      await createContentAssetIfMissing(tenant().id, asset);
    });

    it('returns the tenant’s assets with the ids given', async () => {
      const other = buildTestContentAsset({ id: crypto.randomUUID() });
      const notAsked = buildTestContentAsset({ id: crypto.randomUUID() });
      await Promise.all(
        [other, notAsked].map((row) =>
          createContentAssetIfMissing(tenant().id, row),
        ),
      );

      const assets = await listContentAssetsByIds(tenant().id, [
        asset.id,
        other.id,
      ]);

      expect(assets).toHaveLength(2);
      expect(assets).toEqual(
        expect.arrayContaining([
          expect.objectContaining(asset),
          expect.objectContaining(other),
        ]),
      );
    });

    it('skips an id with no asset', async () => {
      const assets = await listContentAssetsByIds(tenant().id, [
        asset.id,
        crypto.randomUUID(),
      ]);

      expect(assets).toEqual([expect.objectContaining(asset)]);
    });
  });

  it('leaves out another tenant’s asset with the same id, and the trash', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await createContentAssetIfMissing(otherTenantId, buildTestContentAsset());
    const trashed = buildTestContentAsset({
      id: crypto.randomUUID(),
      deletedAt: MOCK_DELETED_AT,
    });
    await createContentAssetIfMissing(tenant().id, trashed);

    await expect(
      listContentAssetsByIds(tenant().id, [MOCK_CONTENT_ASSET_ID, trashed.id]),
    ).resolves.toEqual([]);
  });

  it('returns nothing without querying when given no ids', async () => {
    await expect(listContentAssetsByIds(tenant().id, [])).resolves.toEqual([]);
    expect(getDb).not.toHaveBeenCalled();
  });
});
