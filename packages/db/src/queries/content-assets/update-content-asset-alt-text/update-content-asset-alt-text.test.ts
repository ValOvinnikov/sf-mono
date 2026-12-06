import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import * as schema from '@shinefold/db/schema';
import {
  MOCK_ALT_TEXT,
  MOCK_SUGGESTED_ALT_LOCALES,
  MOCK_TYPED_ALT,
  MOCK_TRANSLATED_ALT_TEXT,
} from '@shinefold/db/testing/content-assets/alt-text-fixtures';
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

afterEach(async () => {
  await db().delete(schema.contentAssets);
});

describe(updateContentAssetAltText, () => {
  it('replaces the image’s alt text in every language', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      altText: MOCK_ALT_TEXT,
    });

    const isUpdated = await updateContentAssetAltText(
      tenant().id,
      id,
      MOCK_TRANSLATED_ALT_TEXT,
    );

    const [stored] = await readTestContentAssets(db(), tenant().id);
    expect(isUpdated).toBe(true);
    expect(stored?.altText).toEqual(MOCK_TRANSLATED_ALT_TEXT);
  });

  it('changes neither the content version nor the file’s change time', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      updatedAt: MOCK_EARLIER_CREATED_AT,
    });

    await updateContentAssetAltText(tenant().id, id, MOCK_TRANSLATED_ALT_TEXT);

    const [stored] = await readTestContentAssets(db(), tenant().id);
    const { contentVersion } = await readTestTenant(db(), tenant().id);
    expect(stored?.updatedAt).toEqual(MOCK_EARLIER_CREATED_AT);
    expect(contentVersion).toBe(tenant().contentVersion);
  });

  it('clears the alt text', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      altText: MOCK_TRANSLATED_ALT_TEXT,
    });

    await updateContentAssetAltText(tenant().id, id, null);

    const [stored] = await readTestContentAssets(db(), tenant().id);
    expect(stored?.altText).toBeNull();
  });

  it('stores and returns the languages saved as suggested', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id);

    await updateContentAssetAltText(tenant().id, id, MOCK_TRANSLATED_ALT_TEXT, {
      [LOCALE_ISO_CODES.NL]: true,
    });

    const [stored] = await readTestContentAssets(db(), tenant().id);
    expect(stored?.altSuggestedLocales).toEqual({
      [LOCALE_ISO_CODES.NL]: true,
    });
  });

  it('clears the mark of a language saved without it and keeps the others', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      altText: { ...MOCK_ALT_TEXT, ...MOCK_TRANSLATED_ALT_TEXT },
      altSuggestedLocales: MOCK_SUGGESTED_ALT_LOCALES,
    });

    await updateContentAssetAltText(tenant().id, id, {
      ...MOCK_ALT_TEXT,
      [LOCALE_ISO_CODES.NL]: MOCK_TYPED_ALT,
    });

    const [stored] = await readTestContentAssets(db(), tenant().id);
    expect(stored?.altSuggestedLocales).toEqual({
      [LOCALE_ISO_CODES.EN]: true,
    });
  });

  it('reads an asset saved before the mark existed as not suggested', async () => {
    await insertTestContentAsset(db(), tenant().id, { altText: MOCK_ALT_TEXT });

    const [stored] = await readTestContentAssets(db(), tenant().id);
    expect(stored?.altSuggestedLocales).toBeNull();
  });

  it('changes nothing for another tenant’s image', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const { id } = await insertTestContentAsset(db(), otherTenantId);

    await expect(
      updateContentAssetAltText(tenant().id, id, MOCK_TRANSLATED_ALT_TEXT),
    ).resolves.toBe(false);
    const [stored] = await readTestContentAssets(db(), otherTenantId);
    expect(stored?.altText).toBeNull();
  });

  it('changes nothing for an image in the trash', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      deletedAt: MOCK_DELETED_AT,
    });

    await expect(
      updateContentAssetAltText(tenant().id, id, MOCK_TRANSLATED_ALT_TEXT),
    ).resolves.toBe(false);
  });
});
