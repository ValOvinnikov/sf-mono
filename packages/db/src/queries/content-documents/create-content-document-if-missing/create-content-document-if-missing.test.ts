import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_DOCUMENT_TYPE,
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

  it('leaves an existing document unchanged', async () => {
    const original = buildTestContentDocument();
    await createContentDocumentIfMissing(tenant().id, original);

    const isCreated = await createContentDocumentIfMissing(
      tenant().id,
      buildTestContentDocument(),
    );

    const [stored] = await db().select().from(schema.contentDocuments);
    expect(isCreated).toBe(false);
    expect(stored?.published).toEqual(original);
  });

  it('stores a document with the same id for each tenant', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());

    await createContentDocumentIfMissing(
      tenant().id,
      buildTestContentDocument(),
    );
    const isCreated = await createContentDocumentIfMissing(
      otherTenantId,
      buildTestContentDocument(),
    );

    expect(isCreated).toBe(true);
  });

  it('removes a tenant’s documents when the tenant is deleted', async () => {
    await createContentDocumentIfMissing(
      tenant().id,
      buildTestContentDocument(),
    );

    await db().delete(schema.tenants).where(eq(schema.tenants.id, tenant().id));

    const rows = await db().select().from(schema.contentDocuments);
    expect(rows).toHaveLength(0);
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
