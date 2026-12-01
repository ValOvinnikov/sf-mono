import { CONTENT_COPY } from '@shinefold/db/constants';
import { listContentDocumentReferrers } from '@shinefold/db/queries/content-documents/list-content-document-referrers';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  buildTestReferringContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_DOCUMENT_TYPE,
  MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { eq } from 'drizzle-orm';

import { createContentDocumentIfMissing } from './create-content-document-if-missing';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

describe(createContentDocumentIfMissing, () => {
  it('stores the document as its published copy', async () => {
    const document = buildTestContentDocument();

    const isCreated = await createContentDocumentIfMissing(
      tenant().id,
      document,
    );

    const [stored] = await db().select().from(schema.contentDocuments);
    expect(isCreated).toBe(true);
    expect(stored?.tenantId).toBe(tenant().id);
    expect(stored?.id).toBe(MOCK_CONTENT_DOCUMENT_ID);
    expect(stored?.type).toBe(MOCK_CONTENT_DOCUMENT_TYPE);
    expect(stored?.language).toBe(document.language);
    expect(stored?.draft).toBeNull();
    expect(stored?.published).toEqual(document);
  });

  describe('for a document already stored', () => {
    const original = buildTestContentDocument();

    beforeEach(async () => {
      await createContentDocumentIfMissing(tenant().id, original);
    });

    it('leaves it unchanged', async () => {
      const isCreated = await createContentDocumentIfMissing(
        tenant().id,
        buildTestContentDocument(),
      );

      const [stored] = await db().select().from(schema.contentDocuments);
      expect(isCreated).toBe(false);
      expect(stored?.published).toEqual(original);
    });

    it('adds none of the new copy’s references', async () => {
      await createContentDocumentIfMissing(
        tenant().id,
        buildTestReferringContentDocument([
          MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
        ]),
      );

      const references = await db().select().from(schema.contentReferences);
      expect(references).toEqual([]);
    });

    it('stores a document with the same id for another tenant', async () => {
      const { id: otherTenantId } = await insertTestTenant(db());

      const isCreated = await createContentDocumentIfMissing(
        otherTenantId,
        buildTestContentDocument(),
      );

      expect(isCreated).toBe(true);
    });

    it('removes the tenant’s documents when the tenant is deleted', async () => {
      await db()
        .delete(schema.tenants)
        .where(eq(schema.tenants.id, tenant().id));

      const rows = await db().select().from(schema.contentDocuments);
      expect(rows).toHaveLength(0);
    });
  });

  describe('for a document that refers to another', () => {
    beforeEach(async () => {
      await createContentDocumentIfMissing(
        tenant().id,
        buildTestReferringContentDocument([
          MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
          MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
        ]),
      );
    });

    it.each([
      MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
      MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
    ])('lists it as a referrer of %s', async (toId) => {
      expect(
        await listContentDocumentReferrers(
          tenant().id,
          toId,
          CONTENT_COPY.PUBLISHED,
        ),
      ).toEqual([MOCK_CONTENT_DOCUMENT_ID]);
    });

    it('stores the reference although the document referred to does not exist', async () => {
      const references = await db()
        .select({ toId: schema.contentReferences.toId })
        .from(schema.contentReferences)
        .where(
          eq(
            schema.contentReferences.toId,
            MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
          ),
        );

      expect(references).toHaveLength(1);
    });

    it('removes the references it held when it is deleted', async () => {
      await db().delete(schema.contentDocuments);

      const references = await db().select().from(schema.contentReferences);
      expect(references).toEqual([]);
    });
  });

  it('leaves no references behind when the document write fails', async () => {
    const { id: missingTenantId } = await insertTestTenant(db());
    await db()
      .delete(schema.tenants)
      .where(eq(schema.tenants.id, missingTenantId));

    await expect(
      createContentDocumentIfMissing(
        missingTenantId,
        buildTestReferringContentDocument([
          MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
        ]),
      ),
    ).rejects.toThrow();
    const references = await db().select().from(schema.contentReferences);
    expect(references).toEqual([]);
  });

  it('refuses a row with neither a draft nor a published copy', async () => {
    await expect(
      db().insert(schema.contentDocuments).values({
        tenantId: tenant().id,
        id: MOCK_CONTENT_DOCUMENT_ID,
        type: MOCK_CONTENT_DOCUMENT_TYPE,
      }),
    ).rejects.toThrow();
  });
});
