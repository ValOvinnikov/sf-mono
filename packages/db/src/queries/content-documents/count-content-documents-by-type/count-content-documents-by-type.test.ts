import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  insertTestContentLibrary,
  MOCK_CONTENT_DOCUMENT_TYPE,
  MOCK_OTHER_CONTENT_DOCUMENT_TYPE,
  MOCK_OTHER_TYPE_CONTENT_DOCUMENT_ID,
  MOCK_TRASHED_CONTENT_DOCUMENT_ID,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { eq } from 'drizzle-orm';

import { countContentDocumentsByType } from './count-content-documents-by-type';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const TYPES = [MOCK_CONTENT_DOCUMENT_TYPE, MOCK_OTHER_CONTENT_DOCUMENT_TYPE];

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

describe(countContentDocumentsByType, () => {
  let liveLibraryCount: number;

  beforeEach(async () => {
    const { draftCopy } = await insertTestContentLibrary(db(), tenant().id);
    liveLibraryCount = draftCopy.length;
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestContentDocument({
        _id: MOCK_OTHER_TYPE_CONTENT_DOCUMENT_ID,
        _type: MOCK_OTHER_CONTENT_DOCUMENT_TYPE,
      }),
    });
  });

  it('counts each type’s documents outside the trash', async () => {
    expect(await countContentDocumentsByType(tenant().id, TYPES)).toEqual({
      [MOCK_CONTENT_DOCUMENT_TYPE]: liveLibraryCount,
      [MOCK_OTHER_CONTENT_DOCUMENT_TYPE]: 1,
    });
  });

  it('counts a document again once it is restored from the trash', async () => {
    await db()
      .update(schema.contentDocuments)
      .set({ deletedAt: null })
      .where(eq(schema.contentDocuments.id, MOCK_TRASHED_CONTENT_DOCUMENT_ID));

    const counts = await countContentDocumentsByType(tenant().id, TYPES);

    expect(counts[MOCK_CONTENT_DOCUMENT_TYPE]).toBe(liveLibraryCount + 1);
  });

  it('leaves out the types it was not asked for', async () => {
    expect(
      await countContentDocumentsByType(tenant().id, [
        MOCK_OTHER_CONTENT_DOCUMENT_TYPE,
      ]),
    ).toEqual({ [MOCK_OTHER_CONTENT_DOCUMENT_TYPE]: 1 });
  });

  it('counts nothing when asked for no types', async () => {
    expect(await countContentDocumentsByType(tenant().id, [])).toEqual({});
  });

  it('counts none of another tenant’s documents', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());

    expect(await countContentDocumentsByType(otherTenantId, TYPES)).toEqual({});
  });
});
