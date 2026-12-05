import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_DOCUMENT_TYPE,
  MOCK_DELETED_AT,
  readTestContentDocuments,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestContentReference,
  selectTestContentReferences,
} from '@shinefold/db/testing/content-documents/reference-fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { deleteContentDocumentForever } from './delete-content-document-forever';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);
const published = buildTestContentDocument();

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

describe(deleteContentDocumentForever, () => {
  it('deletes a document in the trash with its reference rows', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published,
      deletedAt: MOCK_DELETED_AT,
    });
    await insertTestContentReference(db(), tenant().id);

    const deleted = await deleteContentDocumentForever(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
    );

    expect(deleted).toEqual({ type: MOCK_CONTENT_DOCUMENT_TYPE });
    await expect(readTestContentDocuments(db(), tenant().id)).resolves.toEqual(
      [],
    );
    await expect(selectTestContentReferences(db())).resolves.toEqual([]);
  });

  it('leaves a document outside the trash in place', async () => {
    await insertTestContentDocument(db(), tenant().id, { published });

    const deleted = await deleteContentDocumentForever(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
    );

    expect(deleted).toBeUndefined();
    await expect(
      readTestContentDocuments(db(), tenant().id),
    ).resolves.toHaveLength(1);
  });
});
