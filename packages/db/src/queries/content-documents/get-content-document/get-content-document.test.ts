import { CONTENT_COPY } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { getContentDocument } from './get-content-document';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

describe(getContentDocument, () => {
  const draft = buildTestContentDocument();
  const published = buildTestContentDocument();

  describe('for a document with a draft and a published copy', () => {
    beforeEach(async () => {
      await insertTestContentDocument(db(), tenant().id, { draft, published });
    });

    it('returns the draft from the drafts copy', async () => {
      const entry = await getContentDocument(
        tenant().id,
        MOCK_CONTENT_DOCUMENT_ID,
        CONTENT_COPY.DRAFT,
      );

      expect(entry?.document).toEqual(draft);
    });

    it('returns the published copy from the published copy', async () => {
      const entry = await getContentDocument(
        tenant().id,
        MOCK_CONTENT_DOCUMENT_ID,
        CONTENT_COPY.PUBLISHED,
      );

      expect(entry?.document).toEqual(published);
    });
  });

  it('returns the published copy from the drafts copy when no draft exists', async () => {
    await insertTestContentDocument(db(), tenant().id, { published });

    const entry = await getContentDocument(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.DRAFT,
    );

    expect(entry?.document).toEqual(published);
  });

  it('returns nothing from the published copy for a draft-only document', async () => {
    await insertTestContentDocument(db(), tenant().id, { draft });

    const entry = await getContentDocument(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.PUBLISHED,
    );

    expect(entry).toBeUndefined();
  });

  it('returns nothing for a document in the trash', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published,
      deletedAt: MOCK_DELETED_AT,
    });

    const entry = await getContentDocument(
      tenant().id,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.DRAFT,
    );

    expect(entry).toBeUndefined();
  });

  it('returns only the asking tenant’s document when ids are shared', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentDocument(db(), tenant().id, { published });
    await insertTestContentDocument(db(), otherTenantId, { published: draft });

    const entry = await getContentDocument(
      otherTenantId,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.PUBLISHED,
    );

    expect(entry?.document).toEqual(draft);
  });
});
