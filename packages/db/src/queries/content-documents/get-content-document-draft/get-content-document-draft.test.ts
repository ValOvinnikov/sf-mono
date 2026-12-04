import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { getContentDocumentDraft } from './get-content-document-draft';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

describe(getContentDocumentDraft, () => {
  const draft = buildTestContentDocument();
  const published = buildTestContentDocument();

  it('returns the draft of a document with a published copy', async () => {
    await insertTestContentDocument(db(), tenant().id, { draft, published });

    const entry = await getContentDocumentDraft(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
    );

    expect(entry?.document).toEqual(draft);
  });

  it('returns nothing for a document with only a published copy', async () => {
    await insertTestContentDocument(db(), tenant().id, { published });

    await expect(
      getContentDocumentDraft(tenant().id, MOCK_CONTENT_DOCUMENT_ID),
    ).resolves.toBeUndefined();
  });

  it('returns nothing for a draft in the trash', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft,
      deletedAt: MOCK_DELETED_AT,
    });

    await expect(
      getContentDocumentDraft(tenant().id, MOCK_CONTENT_DOCUMENT_ID),
    ).resolves.toBeUndefined();
  });
});
