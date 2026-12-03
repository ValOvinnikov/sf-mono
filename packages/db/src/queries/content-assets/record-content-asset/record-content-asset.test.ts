import { ERROR_CODE } from '@shinefold/config/constants';
import { CONTENT_ASSET_ID_PREFIX } from '@shinefold/db/queries/content-assets/content-asset-id';
import { listContentAssetsByIds } from '@shinefold/db/queries/content-assets/list-content-assets-by-ids';
import { listContentAssetsPage } from '@shinefold/db/queries/content-assets/list-content-assets-page';
import type { TContentAssetUpload } from '@shinefold/db/queries/content-assets/record-content-asset';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentAssetUpload,
  MOCK_MEDIA_FIRST_PAGE,
  MOCK_STORAGE_LIMIT_BYTES,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import {
  insertTestTenant,
  insertTestUser,
} from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { unwrapOk } from '@shinefold/db/testing/tenants/fixtures';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { recordContentAsset } from './record-content-asset';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentAssets);
  await db().delete(schema.users);
});

async function recordWithinLimit(
  tenantId: string,
  upload: TContentAssetUpload,
) {
  return unwrapOk(
    await recordContentAsset(tenantId, upload, MOCK_STORAGE_LIMIT_BYTES),
  );
}

describe(recordContentAsset, () => {
  it('stores the upload for the tenant and returns it', async () => {
    const { id: createdBy } = await insertTestUser(db());
    const upload = buildTestContentAssetUpload({ createdBy });

    const recorded = await recordWithinLimit(tenant().id, upload);

    expect(recorded).toMatchObject(upload);
    expect(recorded.id.startsWith(CONTENT_ASSET_ID_PREFIX)).toBe(true);
    await expect(readTestContentAssets(db(), tenant().id)).resolves.toEqual([
      recorded,
    ]);
  });

  it('gives every upload its own id', async () => {
    const first = await recordWithinLimit(
      tenant().id,
      buildTestContentAssetUpload(),
    );
    const second = await recordWithinLimit(
      tenant().id,
      buildTestContentAssetUpload(),
    );

    expect(second.id).not.toBe(first.id);
  });

  describe('for a URL the tenant already recorded', () => {
    let stored: TContentAssetUpload;

    beforeEach(async () => {
      stored = buildTestContentAssetUpload();
      await recordWithinLimit(tenant().id, stored);
    });

    it('writes nothing and says it is already recorded', async () => {
      const recorded = await recordContentAsset(
        tenant().id,
        buildTestContentAssetUpload({ url: stored.url }),
        MOCK_STORAGE_LIMIT_BYTES,
      );

      expect(recorded).toEqual({
        ok: false,
        error: ERROR_CODE.DB_URL_ALREADY_RECORDED,
      });
      await expect(
        readTestContentAssets(db(), tenant().id),
      ).resolves.toMatchObject([stored]);
    });

    it('keeps one row when two record it at once', async () => {
      const upload = buildTestContentAssetUpload();

      await Promise.all([
        recordContentAsset(tenant().id, upload, MOCK_STORAGE_LIMIT_BYTES),
        recordContentAsset(tenant().id, upload, MOCK_STORAGE_LIMIT_BYTES),
      ]);

      const rows = await readTestContentAssets(db(), tenant().id);
      expect(rows.filter(({ url }) => url === upload.url)).toHaveLength(1);
    });

    it('records the same URL for another tenant', async () => {
      const { id: otherTenantId } = await insertTestTenant(db());

      const recorded = await recordContentAsset(
        otherTenantId,
        stored,
        MOCK_STORAGE_LIMIT_BYTES,
      );

      expect(unwrapOk(recorded)).toMatchObject(stored);
    });
  });

  describe('against the storage limit', () => {
    let stored: TContentAssetUpload;
    let upload: TContentAssetUpload;

    beforeEach(async () => {
      upload = buildTestContentAssetUpload();
      stored = buildTestContentAssetUpload();
      await recordContentAsset(tenant().id, stored, MOCK_STORAGE_LIMIT_BYTES);
    });

    it('keeps an upload that fills the space left exactly', async () => {
      const recorded = await recordContentAsset(
        tenant().id,
        upload,
        stored.sizeBytes + upload.sizeBytes,
      );

      expect(unwrapOk(recorded)).toMatchObject(upload);
    });

    it('takes back an upload that would exceed it and says the storage is full', async () => {
      const recorded = await recordContentAsset(
        tenant().id,
        upload,
        stored.sizeBytes + upload.sizeBytes - 1,
      );

      expect(recorded).toEqual({
        ok: false,
        error: ERROR_CODE.DB_STORAGE_LIMIT_EXCEEDED,
      });
      await expect(
        readTestContentAssets(db(), tenant().id),
      ).resolves.toMatchObject([stored]);
    });

    it('counts only the tenant’s own files', async () => {
      const { id: otherTenantId } = await insertTestTenant(db());

      const recorded = await recordContentAsset(
        otherTenantId,
        upload,
        upload.sizeBytes,
      );

      expect(unwrapOk(recorded)).toMatchObject(upload);
    });
  });

  describe('beside another tenant', () => {
    let otherTenantId: string;

    beforeEach(async () => {
      ({ id: otherTenantId } = await insertTestTenant(db()));
    });

    it('lists the upload in Media for its tenant and never for another', async () => {
      const { id } = await recordWithinLimit(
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
      const recorded = await recordWithinLimit(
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
