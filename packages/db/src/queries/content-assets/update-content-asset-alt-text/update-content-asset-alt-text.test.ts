import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import * as schema from '@shinefold/db/schema';
import {
  insertTestContentAsset,
  MOCK_EARLIER_CREATED_AT,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import {
  readTestTenant,
  useTestTenant,
} from '@shinefold/db/testing/test-tenant';

import { updateContentAssetAltText } from './update-content-asset-alt-text';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const ALT_TEXT = { [LOCALE_ISO_CODES.NL]: 'Een vuurtoren' };

afterEach(async () => {
  await db().delete(schema.contentAssets);
});

describe(updateContentAssetAltText, () => {
  it('replaces the image’s alt text in every language', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      altText: { [LOCALE_ISO_CODES.EN]: 'A lighthouse' },
    });

    const isUpdated = await updateContentAssetAltText(
      tenant().id,
      id,
      ALT_TEXT,
    );

    const [stored] = await readTestContentAssets(db(), tenant().id);
    expect(isUpdated).toBe(true);
    expect(stored?.altText).toEqual(ALT_TEXT);
  });

  it('changes neither the content version nor the file’s change time', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      updatedAt: MOCK_EARLIER_CREATED_AT,
    });

    await updateContentAssetAltText(tenant().id, id, ALT_TEXT);

    const [stored] = await readTestContentAssets(db(), tenant().id);
    const { contentVersion } = await readTestTenant(db(), tenant().id);
    expect(stored?.updatedAt).toEqual(MOCK_EARLIER_CREATED_AT);
    expect(contentVersion).toBe(tenant().contentVersion);
  });

  it('clears the alt text', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      altText: ALT_TEXT,
    });

    await updateContentAssetAltText(tenant().id, id, null);

    const [stored] = await readTestContentAssets(db(), tenant().id);
    expect(stored?.altText).toBeNull();
  });

  it('changes nothing for another tenant’s image', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const { id } = await insertTestContentAsset(db(), otherTenantId);

    await expect(
      updateContentAssetAltText(tenant().id, id, ALT_TEXT),
    ).resolves.toBe(false);
    const [stored] = await readTestContentAssets(db(), otherTenantId);
    expect(stored?.altText).toBeNull();
  });

  it('changes nothing for an image in the trash', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      deletedAt: MOCK_DELETED_AT,
    });

    await expect(
      updateContentAssetAltText(tenant().id, id, ALT_TEXT),
    ).resolves.toBe(false);
  });
});
