import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentAsset,
  MOCK_DOCUMENT_ASSET_MEDIA_TYPE,
  readTestContentAssets,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestTenant,
  insertTestUser,
} from '@shinefold/db/testing/fixtures';
import { MOCK_NOW } from '@shinefold/db/testing/frozen-clock';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { eq } from 'drizzle-orm';

import { createContentAssetIfMissing } from './create-content-asset-if-missing';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentAssets);
  await db().delete(schema.users);
});

describe(createContentAssetIfMissing, () => {
  it('stores the asset for the tenant', async () => {
    const asset = buildTestContentAsset();

    const isCreated = await createContentAssetIfMissing(tenant().id, asset);

    const [stored] = await readTestContentAssets(db(), tenant().id);
    expect(isCreated).toBe(true);
    expect(stored).toMatchObject(asset);
  });

  it('stores a file that is not an image without dimensions', async () => {
    await createContentAssetIfMissing(
      tenant().id,
      buildTestContentAsset({
        mediaType: MOCK_DOCUMENT_ASSET_MEDIA_TYPE,
        width: undefined,
        height: undefined,
        blurPlaceholder: undefined,
      }),
    );

    const [stored] = await readTestContentAssets(db(), tenant().id);
    expect(stored?.width).toBeNull();
    expect(stored?.height).toBeNull();
    expect(stored?.blurPlaceholder).toBeNull();
  });

  it('reads back no alt text, focal point or trash state when recorded without them', async () => {
    await createContentAssetIfMissing(tenant().id, buildTestContentAsset());

    const [stored] = await readTestContentAssets(db(), tenant().id);
    expect(stored?.altText).toBeNull();
    expect(stored?.focalX).toBeNull();
    expect(stored?.focalY).toBeNull();
    expect(stored?.deletedAt).toBeNull();
    expect(stored?.deletedBy).toBeNull();
    expect(stored?.updatedAt).toBeInstanceOf(Date);
  });

  it('stores the asset for the tenant given, whatever tenant the asset carries', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const rowFromOtherTenant = {
      ...buildTestContentAsset(),
      tenantId: otherTenantId,
    };

    await createContentAssetIfMissing(tenant().id, rowFromOtherTenant);

    await expect(
      readTestContentAssets(db(), tenant().id),
    ).resolves.toHaveLength(1);
    await expect(readTestContentAssets(db(), otherTenantId)).resolves.toEqual(
      [],
    );
  });

  it('refuses a focal point with only one coordinate', async () => {
    await expect(
      createContentAssetIfMissing(
        tenant().id,
        buildTestContentAsset({ focalX: 0.5 }),
      ),
    ).rejects.toThrow();
  });

  it('refuses a focal point outside the image', async () => {
    await expect(
      createContentAssetIfMissing(
        tenant().id,
        buildTestContentAsset({ focalX: 1.5, focalY: 0.5 }),
      ),
    ).rejects.toThrow();
  });

  describe('for an asset already stored', () => {
    const original = buildTestContentAsset();

    beforeEach(async () => {
      await createContentAssetIfMissing(tenant().id, original);
    });

    it('leaves it unchanged', async () => {
      const isCreated = await createContentAssetIfMissing(
        tenant().id,
        buildTestContentAsset(),
      );

      const stored = await readTestContentAssets(db(), tenant().id);
      expect(isCreated).toBe(false);
      expect(stored).toEqual([expect.objectContaining(original)]);
    });

    it('removes it when the tenant is deleted', async () => {
      await db()
        .delete(schema.tenants)
        .where(eq(schema.tenants.id, tenant().id));

      await expect(db().select().from(schema.contentAssets)).resolves.toEqual(
        [],
      );
    });
  });

  describe('trashed by a user', () => {
    let deletedBy: string;

    beforeEach(async () => {
      ({ id: deletedBy } = await insertTestUser(db()));
    });

    it('stores multilingual alt text, a focal point, its file change and trash state', async () => {
      const media = {
        altText: {
          [LOCALE_ISO_CODES.EN]: 'A lighthouse at dusk',
          [LOCALE_ISO_CODES.NL]: 'Een vuurtoren in de schemering',
        },
        focalX: 0.25,
        focalY: 0.75,
        updatedAt: MOCK_NOW,
        deletedAt: MOCK_DELETED_AT,
        deletedBy,
      };

      await createContentAssetIfMissing(
        tenant().id,
        buildTestContentAsset(media),
      );

      const [stored] = await readTestContentAssets(db(), tenant().id);
      expect(stored).toMatchObject(media);
    });

    it('keeps the asset with no deleter once the user is deleted', async () => {
      await createContentAssetIfMissing(
        tenant().id,
        buildTestContentAsset({ deletedAt: MOCK_DELETED_AT, deletedBy }),
      );

      await db().delete(schema.users).where(eq(schema.users.id, deletedBy));

      const [stored] = await readTestContentAssets(db(), tenant().id);
      expect(stored?.deletedAt).toEqual(MOCK_DELETED_AT);
      expect(stored?.deletedBy).toBeNull();
    });
  });
});
