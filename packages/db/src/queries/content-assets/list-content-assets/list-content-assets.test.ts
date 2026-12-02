import { createContentAssetIfMissing } from '@shinefold/db/queries/content-assets/create-content-asset-if-missing';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentAsset,
  MOCK_EARLIER_CREATED_AT,
} from '@shinefold/db/testing/content-assets/fixtures';
import { MOCK_DELETED_AT } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { MOCK_NOW } from '@shinefold/db/testing/frozen-clock';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { listContentAssets } from './list-content-assets';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentAssets);
});

describe(listContentAssets, () => {
  it('returns the tenant’s assets newest first', async () => {
    const older = buildTestContentAsset({ id: crypto.randomUUID() });
    const newer = buildTestContentAsset({ id: crypto.randomUUID() });
    await db()
      .insert(schema.contentAssets)
      .values([
        { tenantId: tenant().id, ...older, createdAt: MOCK_EARLIER_CREATED_AT },
        { tenantId: tenant().id, ...newer, createdAt: MOCK_NOW },
      ]);

    const assets = await listContentAssets(tenant().id);

    expect(assets.map(({ id }) => id)).toEqual([newer.id, older.id]);
  });

  it('leaves out another tenant’s assets and the trash', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await createContentAssetIfMissing(otherTenantId, buildTestContentAsset());
    await createContentAssetIfMissing(
      tenant().id,
      buildTestContentAsset({ deletedAt: MOCK_DELETED_AT }),
    );

    await expect(listContentAssets(tenant().id)).resolves.toEqual([]);
  });
});
