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

function readRows(tenantId: string) {
  return db()
    .select()
    .from(schema.contentDocuments)
    .where(eq(schema.contentDocuments.tenantId, tenantId));
}

describe(replaceContentDocument, () => {
  it('stores a missing document as its published copy', async () => {
    const document = buildTestContentDocument();

    await replaceContentDocument(tenant().id, document);

    expect(await readRows(tenant().id)).toEqual([
      expect.objectContaining({ draft: null, published: document }),
    ]);
  });

  it('stores the new published copy, clears the draft and raises the revision', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestContentDocument(),
      published: buildTestContentDocument(),
    });
    const [before] = await readRows(tenant().id);
    const replacement = buildTestContentDocument();

    await replaceContentDocument(tenant().id, replacement);

    expect(await readRows(tenant().id)).toEqual([
      expect.objectContaining({
        draft: null,
        published: replacement,
        revision: (before?.revision ?? 0) + 1,
      }),
    ]);
  });

  it('takes a document out of the trash and clears who deleted it', async () => {
    const { id: deletedBy } = await insertTestUser(db());
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument(),
      deletedAt: MOCK_DELETED_AT,
      deletedBy,
    });

    await replaceContentDocument(tenant().id, buildTestContentDocument());

    expect(await readRows(tenant().id)).toEqual([
      expect.objectContaining({ deletedAt: null, deletedBy: null }),
    ]);
  });

  it('leaves another tenant’s document with the same id unchanged', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const original = buildTestContentDocument();
    await insertTestContentDocument(db(), otherTenantId, {
      published: original,
    });

    await replaceContentDocument(tenant().id, buildTestContentDocument());

    expect(await readRows(otherTenantId)).toEqual([
      expect.objectContaining({ published: original }),
    ]);
  });
});
