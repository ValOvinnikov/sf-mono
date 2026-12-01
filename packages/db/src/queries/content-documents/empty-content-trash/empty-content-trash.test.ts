import { CONTENT_COPY } from '@shinefold/db/constants';
import { countContentDocuments } from '@shinefold/db/queries/content-documents/count-content-documents';
import * as schema from '@shinefold/db/schema';
import { insertTestContentLibrary } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { isNotNull } from 'drizzle-orm';

import { emptyContentTrash } from './empty-content-trash';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

describe(emptyContentTrash, () => {
  it('deletes every trashed document of the tenant and none of another’s', async () => {
    await insertTestContentLibrary(db(), tenant().id);
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentLibrary(db(), otherTenantId);

    const deletedCount = await emptyContentTrash(tenant().id);

    const trashed = await db()
      .select({ tenantId: schema.contentDocuments.tenantId })
      .from(schema.contentDocuments)
      .where(isNotNull(schema.contentDocuments.deletedAt));
    expect(deletedCount).toBe(1);
    expect(trashed).toEqual([{ tenantId: otherTenantId }]);
    await expect(
      countContentDocuments(tenant().id, CONTENT_COPY.DRAFT),
    ).resolves.toBe(3);
  });
});
