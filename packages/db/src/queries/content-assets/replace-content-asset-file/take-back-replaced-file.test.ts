import * as schema from '@shinefold/db/schema';
import type { TNewContentAsset } from '@shinefold/db/schema/content-assets';
import {
  buildTestContentAssetFile,
  insertTestContentAsset,
  MOCK_EARLIER_CREATED_AT,
  MOCK_STORAGE_LIMIT_BYTES,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { useFrozenClock } from '@shinefold/db/testing/frozen-clock';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { unwrapOk } from '@shinefold/db/testing/tenants/fixtures';
import {
  readTestContentVersion,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';

import { replaceContentAssetFile } from './replace-content-asset-file';
import {
  takeBackReplacedFile,
  type TReplacedFile,
} from './take-back-replaced-file';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const newFile = buildTestContentAssetFile();

useFrozenClock();

afterEach(async () => {
  await db().delete(schema.contentAssets);
});

describe(takeBackReplacedFile, () => {
  let original: TNewContentAsset;
  let previous: TReplacedFile;
  let usedBytes: number;

  beforeEach(async () => {
    original = await insertTestContentAsset(db(), tenant().id, {
      updatedAt: MOCK_EARLIER_CREATED_AT,
    });
    previous = unwrapOk(
      await replaceContentAssetFile(
        tenant().id,
        original.id,
        newFile,
        MOCK_STORAGE_LIMIT_BYTES,
      ),
    );
    const racing = await insertTestContentAsset(db(), tenant().id);
    usedBytes = newFile.sizeBytes + racing.sizeBytes;
  });

  describe('when a racing write took the site over the limit', () => {
    let isTakenBack: boolean;

    beforeEach(async () => {
      isTakenBack = await takeBackReplacedFile(
        previous,
        newFile.url,
        usedBytes - 1,
      );
    });

    it('says the file was taken back', () => {
      expect(isTakenBack).toBe(true);
    });

    it('puts the old file back on the image', async () => {
      await expect(readTestContentAssets(db(), tenant().id)).resolves.toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: original.id,
            url: original.url,
            mediaType: original.mediaType,
            sizeBytes: original.sizeBytes,
            width: original.width,
            height: original.height,
            blurPlaceholder: original.blurPlaceholder,
            originalFilename: original.originalFilename,
            updatedAt: MOCK_EARLIER_CREATED_AT,
          }),
        ]),
      );
    });

    it('raises the content version again', async () => {
      await expect(readTestContentVersion(db(), tenant().id)).resolves.toBe(
        tenant().contentVersion + 2,
      );
    });
  });

  it('keeps the new file while the site is within the limit', async () => {
    await expect(
      takeBackReplacedFile(previous, newFile.url, usedBytes),
    ).resolves.toBe(false);
    await expect(readTestContentAssets(db(), tenant().id)).resolves.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: original.id, url: newFile.url }),
      ]),
    );
  });

  it('changes nothing once another replace has swapped the file again', async () => {
    const laterFile = buildTestContentAssetFile({
      sizeBytes: newFile.sizeBytes,
    });
    await replaceContentAssetFile(
      tenant().id,
      original.id,
      laterFile,
      MOCK_STORAGE_LIMIT_BYTES,
    );

    await expect(
      takeBackReplacedFile(previous, newFile.url, usedBytes - 1),
    ).resolves.toBe(false);
    await expect(readTestContentAssets(db(), tenant().id)).resolves.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: original.id, url: laterFile.url }),
      ]),
    );
    await expect(readTestContentVersion(db(), tenant().id)).resolves.toBe(
      tenant().contentVersion + 2,
    );
  });
});
