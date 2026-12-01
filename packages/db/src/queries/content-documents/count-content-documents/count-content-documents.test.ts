import { CONTENT_COPY } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import { insertTestContentLibrary } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { countContentDocuments } from './count-content-documents';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

describe(countContentDocuments, () => {
  beforeEach(async () => {
    await insertTestContentLibrary(db(), tenant().id);
  });

  it('counts every document outside the trash for the drafts copy', async () => {
    expect(await countContentDocuments(tenant().id, CONTENT_COPY.DRAFT)).toBe(
      3,
    );
  });

  it('counts only published documents outside the trash for the published copy', async () => {
    expect(
      await countContentDocuments(tenant().id, CONTENT_COPY.PUBLISHED),
    ).toBe(2);
  });

  it('counts none of another tenant’s documents', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());

    expect(await countContentDocuments(otherTenantId, CONTENT_COPY.DRAFT)).toBe(
      0,
    );
  });
});
