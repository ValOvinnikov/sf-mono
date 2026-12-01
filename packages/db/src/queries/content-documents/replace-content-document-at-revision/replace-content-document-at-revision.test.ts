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
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { eq } from 'drizzle-orm';

import { replaceContentDocumentAtRevision } from './replace-content-document-at-revision';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

async function readRow(tenantId: string) {
  const [row] = await db()
    .select()
    .from(schema.contentDocuments)
    .where(eq(schema.contentDocuments.tenantId, tenantId));

  return row;
}

async function insertAndReadRevision(
  tenantId: string,
  copies: Parameters<typeof insertTestContentDocument>[2],
): Promise<number> {
  await insertTestContentDocument(db(), tenantId, copies);
  const row = await readRow(tenantId);

  return row?.revision ?? 0;
}

describe(replaceContentDocumentAtRevision, () => {
  const original = buildTestContentDocument();

  it('stores the new published copy and raises the revision at the revision read', async () => {
    const revision = await insertAndReadRevision(tenant().id, {
      published: buildTestContentDocument(),
    });
    const replacement = buildTestContentDocument();

    const isReplaced = await replaceContentDocumentAtRevision(
      tenant().id,
      replacement,
      revision,
    );

    const stored = await readRow(tenant().id);
    expect(isReplaced).toBe(true);
    expect(stored?.published).toEqual(replacement);
    expect(stored?.revision).toBe(revision + 1);
  });

  it('leaves the document unchanged and reports it when the revision has moved on', async () => {
    const revision = await insertAndReadRevision(tenant().id, {
      published: original,
    });

    const isReplaced = await replaceContentDocumentAtRevision(
      tenant().id,
      buildTestContentDocument(),
      revision - 1,
    );

    const stored = await readRow(tenant().id);
    expect(isReplaced).toBe(false);
    expect(stored?.published).toEqual(original);
    expect(stored?.revision).toBe(revision);
  });

  it('keeps the draft copy as it was', async () => {
    const draft = buildTestContentDocument();
    const revision = await insertAndReadRevision(tenant().id, {
      draft,
      published: buildTestContentDocument(),
    });

    await replaceContentDocumentAtRevision(
      tenant().id,
      buildTestContentDocument(),
      revision,
    );

    const stored = await readRow(tenant().id);
    expect(stored?.draft).toEqual(draft);
  });

  it('leaves another tenant’s document with the same id unchanged', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    const revision = await insertAndReadRevision(otherTenantId, {
      published: original,
    });

    const isReplaced = await replaceContentDocumentAtRevision(
      tenant().id,
      buildTestContentDocument(),
      revision,
    );

    const stored = await readRow(otherTenantId);
    expect(isReplaced).toBe(false);
    expect(stored?.published).toEqual(original);
  });

  it('leaves a document in the trash unchanged', async () => {
    const revision = await insertAndReadRevision(tenant().id, {
      published: original,
      deletedAt: MOCK_DELETED_AT,
    });

    const isReplaced = await replaceContentDocumentAtRevision(
      tenant().id,
      buildTestContentDocument(),
      revision,
    );

    const stored = await readRow(tenant().id);
    expect(isReplaced).toBe(false);
    expect(stored?.published).toEqual(original);
    expect(stored?.deletedAt).toEqual(MOCK_DELETED_AT);
  });

  describe('for a document whose draft and published copies hold references', () => {
    let revision: number;

    beforeEach(async () => {
      revision = await insertAndReadRevision(tenant().id, {
        draft: buildTestContentDocument(),
        published: buildTestContentDocument(),
      });
      await insertTestContentReference(db(), tenant().id, CONTENT_COPY.DRAFT);
      await insertTestContentReference(db(), tenant().id);
    });

    it('replaces the published copy’s references and keeps the draft copy’s', async () => {
      await replaceContentDocumentAtRevision(
        tenant().id,
        buildTestReferringContentDocument([
          MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
        ]),
        revision,
      );

      const references = await db()
        .select({
          toId: schema.contentReferences.toId,
          copy: schema.contentReferences.copy,
        })
        .from(schema.contentReferences)
        .orderBy(schema.contentReferences.copy);
      expect(references).toEqual([
        {
          toId: MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
          copy: CONTENT_COPY.DRAFT,
        },
        {
          toId: MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
          copy: CONTENT_COPY.PUBLISHED,
        },
      ]);
    });

    it('leaves the references unchanged when the revision has moved on', async () => {
      await replaceContentDocumentAtRevision(
        tenant().id,
        buildTestReferringContentDocument([
          MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
        ]),
        revision - 1,
      );

      const references = await db().select().from(schema.contentReferences);
      expect(references).toHaveLength(2);
      expect(references.map(({ toId }) => toId)).not.toContain(
        MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
      );
    });
  });
});
