import * as schema from '@shinefold/db/schema';
import type { TNewContentAsset } from '@shinefold/db/schema/content-assets';
import {
  buildTestContentAssetFile,
  insertTestContentAsset,
  MOCK_ALT_TEXT,
  MOCK_EARLIER_CREATED_AT,
  MOCK_FOCAL_POINT,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { MOCK_NOW, useFrozenClock } from '@shinefold/db/testing/frozen-clock';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  useTestTenant,
  readTestContentVersion,
} from '@shinefold/db/testing/test-tenant';

import { replaceContentAssetFile } from './replace-content-asset-file';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const newFile = buildTestContentAssetFile();

useFrozenClock();

afterEach(async () => {
  await db().delete(schema.contentAssets);
});

describe(replaceContentAssetFile, () => {
  it('swaps the file under the same image and returns the previous URL', async () => {
    const original = await insertTestContentAsset(db(), tenant().id, {
      altText: MOCK_ALT_TEXT,
      focalX: MOCK_FOCAL_POINT.x,
      focalY: MOCK_FOCAL_POINT.y,
      updatedAt: MOCK_EARLIER_CREATED_AT,
    });

    const previousUrl = await replaceContentAssetFile(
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
        await replaceContentAssetFile(tenant().id, original.id, firstFile),
        await replaceContentAssetFile(tenant().id, original.id, newFile),
      ];

      expect(previousUrls).toEqual([original.url, firstFile.url]);
    });

    it('returns a different URL to each of two overlapping replaces', async () => {
      const previousUrls = await Promise.all([
        replaceContentAssetFile(tenant().id, original.id, firstFile),
        replaceContentAssetFile(tenant().id, original.id, newFile),
      ]);

      expect(new Set(previousUrls).size).toBe(previousUrls.length);
      expect(previousUrls).toContain(original.url);
    });
  });

  it('raises the content version', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id);

    await replaceContentAssetFile(tenant().id, id, newFile);

    await expect(readTestContentVersion(db(), tenant().id)).resolves.toBe(
      tenant().contentVersion + 1,
    );
  });

  it('changes nothing for another tenant’s image', async () => {
    const otherTenant = await insertTestTenant(db());
    const original = await insertTestContentAsset(db(), otherTenant.id);

    await expect(
      replaceContentAssetFile(tenant().id, original.id, newFile),
    ).resolves.toBeUndefined();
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
      replaceContentAssetFile(tenant().id, id, newFile),
    ).resolves.toBeUndefined();
    await expect(readTestContentVersion(db(), tenant().id)).resolves.toBe(
      tenant().contentVersion,
    );
  });
});
