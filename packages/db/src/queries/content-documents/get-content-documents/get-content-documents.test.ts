import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_DELETED_AT,
  MOCK_OTHER_CONTENT_DOCUMENT_ID,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';
import { sortBy } from 'remeda';

import { getContentDocuments } from './get-content-documents';

vi.mock('@shinefold/db/client');

const db = useQueryTestDb();
const tenant = useTestTenant(db);

const first = buildTestContentDocument();
const second = buildTestContentDocument({
  _id: MOCK_OTHER_CONTENT_DOCUMENT_ID,
});

async function readDocuments(tenantId: string, copy: TContentCopy) {
  const entries = await getContentDocuments(
    tenantId,
    [first._id, second._id],
    copy,
  );

  return entries.map(({ document }) => document);
}

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

describe(getContentDocuments, () => {
  describe('with a published document', () => {
    beforeEach(async () => {
      await insertTestContentDocument(db(), tenant().id, { published: first });
    });

    it('returns the draft copy of every document asked for', async () => {
      const draft = buildTestContentDocument({
        _id: MOCK_OTHER_CONTENT_DOCUMENT_ID,
      });
      await insertTestContentDocument(db(), tenant().id, {
        draft,
        published: second,
      });

      expect(await readDocuments(tenant().id, CONTENT_COPY.DRAFT)).toEqual(
        sortBy([first, draft], ({ _id }) => _id),
      );
    });

    it('leaves out a draft-only document from the published copy', async () => {
      await insertTestContentDocument(db(), tenant().id, { draft: second });

      expect(await readDocuments(tenant().id, CONTENT_COPY.PUBLISHED)).toEqual([
        first,
      ]);
    });

    it('leaves out a document in the trash', async () => {
      await insertTestContentDocument(db(), tenant().id, {
        published: second,
        deletedAt: MOCK_DELETED_AT,
      });

      expect(await readDocuments(tenant().id, CONTENT_COPY.DRAFT)).toEqual([
        first,
      ]);
    });

    it('returns only the asking tenant’s documents', async () => {
      const { id: otherTenantId } = await insertTestTenant(db());
      await insertTestContentDocument(db(), otherTenantId, {
        published: second,
      });

      expect(await readDocuments(otherTenantId, CONTENT_COPY.DRAFT)).toEqual([
        second,
      ]);
    });
  });

  it('returns nothing when no ids are asked for', async () => {
    expect(
      await getContentDocuments(tenant().id, [], CONTENT_COPY.DRAFT),
    ).toEqual([]);
  });
});
