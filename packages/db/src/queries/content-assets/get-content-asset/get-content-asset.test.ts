import { createContentAssetIfMissing } from '@shinefold/db/queries/content-assets/create-content-asset-if-missing';
import { userPersonalColumns } from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentAsset,
  MOCK_CONTENT_ASSET_ID,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestTenant,
  insertTestUser,
  MOCK_USER_EMAIL,
  MOCK_USER_NAME,
} from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { getContentAsset } from './get-content-asset';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentAssets);
  await db().delete(schema.users);
});

describe(getContentAsset, () => {
  it('returns the tenant’s asset', async () => {
    const asset = buildTestContentAsset();
    await createContentAssetIfMissing(tenant().id, asset);

    await expect(
      getContentAsset(tenant().id, MOCK_CONTENT_ASSET_ID),
    ).resolves.toMatchObject({ ...asset, createdByName: undefined });
  });

  it('names the person who uploaded it', async () => {
    const { id: createdBy } = await insertTestUser(
      db(),
      userPersonalColumns({ email: MOCK_USER_EMAIL, name: MOCK_USER_NAME }),
    );
    await createContentAssetIfMissing(
      tenant().id,
      buildTestContentAsset({ createdBy }),
    );

    await expect(
      getContentAsset(tenant().id, MOCK_CONTENT_ASSET_ID),
    ).resolves.toMatchObject({ createdBy, createdByName: MOCK_USER_NAME });
  });

  it('returns nothing for an asset recorded for another tenant', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await createContentAssetIfMissing(otherTenantId, buildTestContentAsset());

    await expect(
      getContentAsset(tenant().id, MOCK_CONTENT_ASSET_ID),
    ).resolves.toBeUndefined();
  });

  it('returns nothing for an asset in the trash', async () => {
    await createContentAssetIfMissing(
      tenant().id,
      buildTestContentAsset({ deletedAt: MOCK_DELETED_AT }),
    );

    await expect(
      getContentAsset(tenant().id, MOCK_CONTENT_ASSET_ID),
    ).resolves.toBeUndefined();
  });
});
