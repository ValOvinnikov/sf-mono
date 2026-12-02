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

import { updateContentAssetFocalPoint } from './update-content-asset-focal-point';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const FOCAL_POINT = { x: 0.25, y: 0.75 };

afterEach(async () => {
  await db().delete(schema.contentAssets);
});

async function readContentVersion(tenantId: string) {
  const { contentVersion } = await readTestTenant(db(), tenantId);

  return contentVersion;
}

describe(updateContentAssetFocalPoint, () => {
  it('moves the focal point and raises the content version', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      updatedAt: MOCK_EARLIER_CREATED_AT,
    });

    const isUpdated = await updateContentAssetFocalPoint(
      tenant().id,
      id,
      FOCAL_POINT,
    );

    const [stored] = await readTestContentAssets(db(), tenant().id);
    expect(isUpdated).toBe(true);
    expect(stored).toMatchObject({
      focalX: FOCAL_POINT.x,
      focalY: FOCAL_POINT.y,
      updatedAt: MOCK_EARLIER_CREATED_AT,
    });
    await expect(readContentVersion(tenant().id)).resolves.toBe(
      tenant().contentVersion + 1,
    );
  });

  it('clears the focal point and raises the content version', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      focalX: FOCAL_POINT.x,
      focalY: FOCAL_POINT.y,
    });

    await updateContentAssetFocalPoint(tenant().id, id, undefined);

    const [stored] = await readTestContentAssets(db(), tenant().id);
    expect(stored?.focalX).toBeNull();
    expect(stored?.focalY).toBeNull();
    await expect(readContentVersion(tenant().id)).resolves.toBe(
      tenant().contentVersion + 1,
    );
  });

  it('refuses a focal point outside the image', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id);

    await expect(
      updateContentAssetFocalPoint(tenant().id, id, { x: 1.5, y: 0.5 }),
    ).rejects.toThrow();
  });

  it('changes nothing for another tenant’s image or either content version', async () => {
    const otherTenant = await insertTestTenant(db());
    const { id } = await insertTestContentAsset(db(), otherTenant.id);

    await expect(
      updateContentAssetFocalPoint(tenant().id, id, FOCAL_POINT),
    ).resolves.toBe(false);
    await expect(readContentVersion(tenant().id)).resolves.toBe(
      tenant().contentVersion,
    );
    await expect(readContentVersion(otherTenant.id)).resolves.toBe(
      otherTenant.contentVersion,
    );
  });

  it('changes nothing for an image in the trash', async () => {
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      deletedAt: MOCK_DELETED_AT,
    });

    await expect(
      updateContentAssetFocalPoint(tenant().id, id, FOCAL_POINT),
    ).resolves.toBe(false);
    await expect(readContentVersion(tenant().id)).resolves.toBe(
      tenant().contentVersion,
    );
  });
});
