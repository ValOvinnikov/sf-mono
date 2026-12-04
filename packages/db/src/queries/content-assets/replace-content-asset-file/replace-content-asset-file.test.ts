import { ERROR_CODE } from '@shinefold/config/constants';
import { sumContentAssetStorageBytes } from '@shinefold/db/queries/content-assets/sum-content-asset-storage-bytes';
import * as schema from '@shinefold/db/schema';
import type { TNewContentAsset } from '@shinefold/db/schema/content-assets';
import {
  buildTestContentAssetFile,
  insertTestContentAsset,
  MOCK_ALT_TEXT,
  MOCK_EARLIER_CREATED_AT,
  MOCK_FOCAL_POINT,
  MOCK_STARTER_IMAGE_URL,
  MOCK_STORAGE_LIMIT_BYTES,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { MOCK_NOW, useFrozenClock } from '@shinefold/db/testing/frozen-clock';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { unwrapOk } from '@shinefold/db/testing/tenants/fixtures';
import {
  useTestTenant,
  readTestContentVersion,
} from '@shinefold/db/testing/test-tenant';

import {
  replaceContentAssetFile,
  type TContentAssetFile,
} from './replace-content-asset-file';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const newFile = buildTestContentAssetFile();

useFrozenClock();

afterEach(async () => {
  await db().delete(schema.contentAssets);
});

const NOT_FOUND = { ok: false, error: ERROR_CODE.DB_NOT_FOUND };
const STORAGE_FULL = { ok: false, error: ERROR_CODE.DB_STORAGE_LIMIT_EXCEEDED };

async function replaceWithinLimit(
  tenantId: string,
  id: string,
  file: TContentAssetFile,
) {
  return unwrapOk(
    await replaceContentAssetFile(tenantId, id, file, MOCK_STORAGE_LIMIT_BYTES),
  );
}

describe(replaceContentAssetFile, () => {
  it('swaps the file under the same image and returns the previous URL', async () => {
    const original = await insertTestContentAsset(db(), tenant().id, {
      altText: MOCK_ALT_TEXT,
      focalX: MOCK_FOCAL_POINT.x,
      focalY: MOCK_FOCAL_POINT.y,
      updatedAt: MOCK_EARLIER_CREATED_AT,
    });

    const previousUrl = await replaceWithinLimit(
      tenant().id,
      original.id,
      newFile,
    );

    const stored = await readTestContentAssets(db(), tenant().id);
    expect(previousUrl).toBe(original.url);
    expect(stored).toEqual([
      expect.objectContaining({
        ...newFile,
        id: original.id,
        altText: original.altText,
        focalX: original.focalX,
        focalY: original.focalY,
        updatedAt: MOCK_NOW,
      }),
    ]);
  });

  describe('replaced twice', () => {
    const firstFile = buildTestContentAssetFile();
    let original: TNewContentAsset;

    beforeEach(async () => {
      original = await insertTestContentAsset(db(), tenant().id);
    });

    it('returns to each replace in a row the URL it overwrote', async () => {
      const previousUrls = [
        await replaceWithinLimit(tenant().id, original.id, firstFile),
        await replaceWithinLimit(tenant().id, original.id, newFile),
      ];

      expect(previousUrls).toEqual([original.url, firstFile.url]);
    });

    it('returns a different URL to each of two overlapping replaces', async () => {
      const previousUrls = await Promise.all([
        replaceWithinLimit(tenant().id, original.id, firstFile),
        replaceWithinLimit(tenant().id, original.id, newFile),
      ]);

      expect(new Set(previousUrls).size).toBe(previousUrls.length);
      expect(previousUrls).toContain(original.url);
    });
  });

  it('raises the content version', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id);

    await replaceWithinLimit(tenant().id, id, newFile);

    await expect(readTestContentVersion(db(), tenant().id)).resolves.toBe(
      tenant().contentVersion + 1,
    );
  });

  it('changes nothing for another tenant’s image', async () => {
    const otherTenant = await insertTestTenant(db());
    const original = await insertTestContentAsset(db(), otherTenant.id);

    await expect(
      replaceContentAssetFile(
        tenant().id,
        original.id,
        newFile,
        MOCK_STORAGE_LIMIT_BYTES,
      ),
    ).resolves.toEqual(NOT_FOUND);
    await expect(readTestContentAssets(db(), otherTenant.id)).resolves.toEqual([
      expect.objectContaining({ url: original.url }),
    ]);
    await expect(readTestContentVersion(db(), tenant().id)).resolves.toBe(
      tenant().contentVersion,
    );
  });

  it('changes nothing for an image in the trash', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      deletedAt: MOCK_DELETED_AT,
    });

    await expect(
      replaceContentAssetFile(
        tenant().id,
        id,
        newFile,
        MOCK_STORAGE_LIMIT_BYTES,
      ),
    ).resolves.toEqual(NOT_FOUND);
    await expect(readTestContentVersion(db(), tenant().id)).resolves.toBe(
      tenant().contentVersion,
    );
  });

  describe('against the storage limit', () => {
    let kept: TNewContentAsset;
    let original: TNewContentAsset;

    beforeEach(async () => {
      kept = await insertTestContentAsset(db(), tenant().id);
      original = await insertTestContentAsset(db(), tenant().id);
    });

    it('swaps in a file that fills the space left exactly, counting the old file out', async () => {
      const limit = kept.sizeBytes + newFile.sizeBytes;

      await expect(
        replaceContentAssetFile(tenant().id, original.id, newFile, limit),
      ).resolves.toEqual({ ok: true, data: original.url });
      await expect(sumContentAssetStorageBytes(tenant().id)).resolves.toBe(
        limit,
      );
    });

    it('refuses a file that would exceed it and changes nothing', async () => {
      const result = await replaceContentAssetFile(
        tenant().id,
        original.id,
        newFile,
        kept.sizeBytes + newFile.sizeBytes - 1,
      );

      expect(result).toEqual(STORAGE_FULL);
      await expect(readTestContentAssets(db(), tenant().id)).resolves.toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: original.id, url: original.url }),
        ]),
      );
      await expect(readTestContentVersion(db(), tenant().id)).resolves.toBe(
        tenant().contentVersion,
      );
    });

    it('counts a starter placeholder’s file as nothing', async () => {
      const placeholder = await insertTestContentAsset(db(), tenant().id, {
        url: MOCK_STARTER_IMAGE_URL,
      });

      const result = await replaceContentAssetFile(
        tenant().id,
        placeholder.id,
        newFile,
        kept.sizeBytes + original.sizeBytes + newFile.sizeBytes - 1,
      );

      expect(result).toEqual(STORAGE_FULL);
    });

    it('never lets two replaces at once together exceed it', async () => {
      const usedBytes = await sumContentAssetStorageBytes(tenant().id);
      const limit = usedBytes + 1;
      function growByOneByte(asset: TNewContentAsset) {
        return replaceContentAssetFile(
          tenant().id,
          asset.id,
          buildTestContentAssetFile({ sizeBytes: asset.sizeBytes + 1 }),
          limit,
        );
      }

      const results = await Promise.all([
        growByOneByte(kept),
        growByOneByte(original),
      ]);

      expect(results).toContainEqual(STORAGE_FULL);
      await expect(
        sumContentAssetStorageBytes(tenant().id),
      ).resolves.toBeLessThanOrEqual(limit);
    });
  });
});
