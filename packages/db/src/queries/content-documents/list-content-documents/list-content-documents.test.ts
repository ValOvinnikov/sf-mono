import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { useContentDocumentTestDb } from '@shinefold/db/testing/content-documents/content-document-test-db';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  insertTestContentLibrary,
  MOCK_CONTENT_DOCUMENT_TYPE,
  MOCK_OTHER_CONTENT_DOCUMENT_TYPE,
  MOCK_OTHER_TYPE_CONTENT_DOCUMENT_ID,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';

import { listContentDocuments } from './list-content-documents';

vi.mock('@shinefold/db/client');

const { db, tenant } = useContentDocumentTestDb();

async function listDocuments(
  tenantId: string,
  copy: TContentCopy,
  type?: string,
) {
  const entries = await listContentDocuments(tenantId, copy, type);

  return entries.map(({ document }) => document);
}

describe(listContentDocuments, () => {
  it('returns each draft, else the published copy, from the drafts copy', async () => {
    const { draftCopy } = await insertTestContentLibrary(db(), tenant().id);

    const documents = await listDocuments(tenant().id, CONTENT_COPY.DRAFT);

    expect(documents).toEqual(draftCopy);
  });

  it('returns only published copies from the published copy', async () => {
    const { publishedCopy } = await insertTestContentLibrary(db(), tenant().id);

    const documents = await listDocuments(tenant().id, CONTENT_COPY.PUBLISHED);

    expect(documents).toEqual(publishedCopy);
  });

  it('returns only documents of the type asked for', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument({
        _id: MOCK_OTHER_TYPE_CONTENT_DOCUMENT_ID,
        _type: MOCK_OTHER_CONTENT_DOCUMENT_TYPE,
      }),
    });
    const { draftCopy } = await insertTestContentLibrary(db(), tenant().id);

    const documents = await listDocuments(
      tenant().id,
      CONTENT_COPY.DRAFT,
      MOCK_CONTENT_DOCUMENT_TYPE,
    );

    expect(documents).toEqual(draftCopy);
  });

  it('returns none of another tenant’s documents', async () => {
    await insertTestContentLibrary(db(), tenant().id);
    const { id: otherTenantId } = await insertTestTenant(db());

    const documents = await listDocuments(otherTenantId, CONTENT_COPY.DRAFT);

    expect(documents).toEqual([]);
  });
});
