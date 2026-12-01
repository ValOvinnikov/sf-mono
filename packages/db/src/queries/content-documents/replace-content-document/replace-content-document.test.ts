import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestTenant,
  insertTestUser,
} from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { eq } from 'drizzle-orm';

import { replaceContentDocument } from './replace-content-document';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
  await db().delete(schema.users);
});

async function readRow(tenantId: string) {
  const [row] = await db()
    .select()
    .from(schema.contentDocuments)
    .where(eq(schema.contentDocuments.tenantId, tenantId));

  return row;
}

describe(replaceContentDocument, () => {
  it('stores a missing document as its published copy', async () => {
    const document = buildTestContentDocument();

    await replaceContentDocument(tenant().id, document);

    const stored = await readRow(tenant().id);
    expect(stored?.draft).toBeNull();
    expect(stored?.published).toEqual(document);
  });

  it('stores the new published copy, clears the draft and raises the revision', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestContentDocument(),
      published: buildTestContentDocument(),
    });
    const before = await readRow(tenant().id);
    const replacement = buildTestContentDocument();

    await replaceContentDocument(tenant().id, replacement);

    const stored = await readRow(tenant().id);
    expect(stored?.draft).toBeNull();
    expect(stored?.published).toEqual(replacement);
    expect(stored?.revision).toBe((before?.revision ?? 0) + 1);
  });

  it('takes a document out of the trash and clears who deleted it', async () => {
    const { id: deletedBy } = await insertTestUser(db());
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument(),
      deletedAt: MOCK_DELETED_AT,
      deletedBy,
    });

    await replaceContentDocument(tenant().id, buildTestContentDocument());

    const stored = await readRow(tenant().id);
    expect(stored?.deletedAt).toBeNull();
    expect(stored?.deletedBy).toBeNull();
  });

  it('leaves another tenant’s document with the same id unchanged', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const original = buildTestContentDocument();
    await insertTestContentDocument(db(), otherTenantId, {
      published: original,
    });

    await replaceContentDocument(tenant().id, buildTestContentDocument());

    const stored = await readRow(otherTenantId);
    expect(stored?.published).toEqual(original);
  });
});
