import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentAssetUpload,
  insertTestContentAsset,
  MOCK_EARLIER_CREATED_AT,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { MOCK_NOW, useFrozenClock } from '@shinefold/db/testing/frozen-clock';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  readTestTenant,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';
import { omit } from 'remeda';

import { replaceContentAssetFile } from './replace-content-asset-file';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const newFile = omit(buildTestContentAssetUpload(), ['createdBy']);

useFrozenClock();

afterEach(async () => {
  await db().delete(schema.contentAssets);
});

async function readContentVersion(tenantId: string) {
  const { contentVersion } = await readTestTenant(db(), tenantId);

  return contentVersion;
}

describe(replaceContentAssetFile, () => {
  it('swaps the file under the same image and returns the previous URL', async () => {
    const original = await insertTestContentAsset(db(), tenant().id, {
      altText: { [LOCALE_ISO_CODES.EN]: 'A lighthouse' },
      focalX: 0.25,
      focalY: 0.75,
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

  it('raises the content version', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id);

    await replaceContentAssetFile(tenant().id, id, newFile);

    await expect(readContentVersion(tenant().id)).resolves.toBe(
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
    await expect(readContentVersion(tenant().id)).resolves.toBe(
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
    await expect(readContentVersion(tenant().id)).resolves.toBe(
      tenant().contentVersion,
    );
  });
});
