import { CONTENT_COPY } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  buildTestReferringContentDocument,
  insertTestContentDocument,
  insertTestContentReference,
  MOCK_DELETED_AT,
  MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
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

  describe('for a document with a draft', () => {
    beforeEach(async () => {
      await insertTestContentDocument(db(), tenant().id, {
        draft: buildTestContentDocument(),
        published: buildTestContentDocument(),
      });
      await insertTestContentReference(db(), tenant().id, CONTENT_COPY.DRAFT);
    });

    it('stores the new published copy, clears the draft and raises the revision', async () => {
      const before = await readRow(tenant().id);
      const replacement = buildTestContentDocument();

      await replaceContentDocument(tenant().id, replacement);

      const stored = await readRow(tenant().id);
      expect(stored?.draft).toBeNull();
      expect(stored?.published).toEqual(replacement);
      expect(stored?.revision).toBe((before?.revision ?? 0) + 1);
    });

    it('removes the draft copy’s references with the draft', async () => {
      await replaceContentDocument(tenant().id, buildTestContentDocument());

      const references = await db().select().from(schema.contentReferences);
      expect(references).toEqual([]);
    });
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

  it('keeps only the references the new published copy holds', async () => {
    await replaceContentDocument(
      tenant().id,
      buildTestReferringContentDocument([
        MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
        MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
      ]),
    );

    await replaceContentDocument(
      tenant().id,
      buildTestReferringContentDocument([
        MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
      ]),
    );

    const references = await db()
      .select({ toId: schema.contentReferences.toId })
      .from(schema.contentReferences);
    expect(references).toEqual([
      { toId: MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID },
    ]);
  });
});
