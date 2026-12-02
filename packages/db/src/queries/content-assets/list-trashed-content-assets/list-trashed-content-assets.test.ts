import { userPersonalColumns } from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import * as schema from '@shinefold/db/schema';
import { useContentAssetTestDb } from '@shinefold/db/testing/content-assets/content-asset-test-db';
import { insertTestContentAsset } from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestTenant,
  insertTestUser,
  MOCK_USER_EMAIL,
  MOCK_USER_NAME,
} from '@shinefold/db/testing/fixtures';
import { eq } from 'drizzle-orm';

import { listTrashedContentAssets } from './list-trashed-content-assets';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentAssetTestDb();

describe(listTrashedContentAssets, () => {
  it('lists a trashed image with its filename, deleter and time', async () => {
    const { id: deletedBy } = await insertTestUser(
      db(),
      userPersonalColumns({ email: MOCK_USER_EMAIL, name: MOCK_USER_NAME }),
    );
    const { id, originalFilename } = await insertTestContentAsset(
      db(),
      tenant().id,
      { deletedAt: MOCK_DELETED_AT, deletedBy },
    );

    await expect(listTrashedContentAssets(tenant().id)).resolves.toEqual([
      {
        id,
        filename: originalFilename,
        deletedAt: MOCK_DELETED_AT,
        deletedByName: MOCK_USER_NAME,
      },
    ]);
  });

  it('keeps an image whose deleter was removed, with no deleter', async () => {
    const { id: deletedBy } = await insertTestUser(db());
    const { id } = await insertTestContentAsset(db(), tenant().id, {
      deletedAt: MOCK_DELETED_AT,
      deletedBy,
    });

    await db().delete(schema.users).where(eq(schema.users.id, deletedBy));
    const [trashed] = await listTrashedContentAssets(tenant().id);

    expect(trashed?.id).toBe(id);
    expect(trashed?.deletedByName).toBeUndefined();
  });

  it('lists neither live images nor another tenant’s trash', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentAsset(db(), tenant().id);
    await insertTestContentAsset(db(), otherTenantId, {
      deletedAt: MOCK_DELETED_AT,
    });

    await expect(listTrashedContentAssets(tenant().id)).resolves.toEqual([]);
  });
});
