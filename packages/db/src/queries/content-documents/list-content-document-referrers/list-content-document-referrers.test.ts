import { CONTENT_COPY } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestEditedContentDocumentWithDraftReference,
  insertTestContentReference,
  MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
} from '@shinefold/db/testing/content-documents/reference-fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { listContentDocumentReferrers } from './list-content-document-referrers';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

describe(listContentDocumentReferrers, () => {
  describe('for a document whose draft and published copies refer differently', () => {
    beforeEach(async () => {
      await insertTestEditedContentDocumentWithDraftReference(
        db(),
        tenant().id,
      );
    });

    it('lists it as a referrer of the drafts copy', async () => {
      expect(
        await listContentDocumentReferrers(
          tenant().id,
          MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
          CONTENT_COPY.DRAFT,
        ),
      ).toEqual([MOCK_CONTENT_DOCUMENT_ID]);
    });

    it('leaves it out of the published copy’s referrers', async () => {
      expect(
        await listContentDocumentReferrers(
          tenant().id,
          MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
          CONTENT_COPY.PUBLISHED,
        ),
      ).toEqual([]);
    });
  });

  it('lists a published-only referrer for the drafts copy too', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument(),
    });
    await insertTestContentReference(db(), tenant().id);

    expect(
      await listContentDocumentReferrers(
        tenant().id,
        MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
        CONTENT_COPY.DRAFT,
      ),
    ).toEqual([MOCK_CONTENT_DOCUMENT_ID]);
  });

  it('leaves out a referrer in the trash', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument(),
      deletedAt: MOCK_DELETED_AT,
    });
    await insertTestContentReference(db(), tenant().id);

    expect(
      await listContentDocumentReferrers(
        tenant().id,
        MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
        CONTENT_COPY.PUBLISHED,
      ),
    ).toEqual([]);
  });

  it('lists none of another tenant’s referrers', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument(),
    });
    await insertTestContentReference(db(), tenant().id);

    expect(
      await listContentDocumentReferrers(
        otherTenantId,
        MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
        CONTENT_COPY.PUBLISHED,
      ),
    ).toEqual([]);
  });
});
