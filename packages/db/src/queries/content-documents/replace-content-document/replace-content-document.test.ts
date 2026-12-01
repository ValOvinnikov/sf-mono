import { CONTENT_COPY } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  mockReferringContentDocument,
  insertTestEditedContentDocumentWithDraftReference,
  MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
  selectTestContentReferences,
} from '@shinefold/db/testing/content-documents/reference-fixtures';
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
      await insertTestEditedContentDocumentWithDraftReference(
        db(),
        tenant().id,
      );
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

      const references = await selectTestContentReferences(db());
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
      mockReferringContentDocument([
        MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
        MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
      ]),
    );

    await replaceContentDocument(
      tenant().id,
      mockReferringContentDocument([MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID]),
    );

    expect(await selectTestContentReferences(db())).toEqual([
      {
        toId: MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
        copy: CONTENT_COPY.PUBLISHED,
      },
    ]);
  });
});
