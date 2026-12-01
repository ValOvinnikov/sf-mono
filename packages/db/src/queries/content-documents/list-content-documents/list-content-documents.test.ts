import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import { insertTestContentLibrary } from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { listContentDocuments } from './list-content-documents';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

async function listDocuments(tenantId: string, copy: TContentCopy) {
  const entries = await listContentDocuments(tenantId, copy);

  return entries.map(({ document }) => document);
}

describe(listContentDocuments, () => {
  it('returns each draft, else the published copy, from the drafts copy', async () => {
    const { edited, published, draftOnly } = await insertTestContentLibrary(
      db(),
      tenant().id,
    );

    const documents = await listDocuments(tenant().id, CONTENT_COPY.DRAFT);

    expect(documents).toHaveLength(3);
    expect(documents).toEqual(
      expect.arrayContaining([edited.draft, published, draftOnly]),
    );
  });

  it('returns only published copies from the published copy', async () => {
    const { edited, published } = await insertTestContentLibrary(
      db(),
      tenant().id,
    );

    const documents = await listDocuments(tenant().id, CONTENT_COPY.PUBLISHED);

    expect(documents).toHaveLength(2);
    expect(documents).toEqual(
      expect.arrayContaining([edited.published, published]),
    );
  });

  it('returns none of another tenant’s documents', async () => {
    await insertTestContentLibrary(db(), tenant().id);
    const { id: otherTenantId } = await insertTestTenant(db());

    expect(await listDocuments(otherTenantId, CONTENT_COPY.DRAFT)).toEqual([]);
  });
});
