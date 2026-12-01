import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_DOCUMENT_TITLE_PATH,
  MOCK_CONTENT_DOCUMENT_TYPE,
  MOCK_DELETED_AT,
  MOCK_OTHER_CONTENT_DOCUMENT_ID,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { listContentDocumentRows } from './list-content-document-rows';

vi.mock('@shinefold/db/client');

const rowsFaker = createMockFaker(84031);

const MOCK_OTHER_TYPE = rowsFaker.word.verb();
const MOCK_GROUP_ID = rowsFaker.string.uuid();
const MOCK_DRAFT_TITLE = rowsFaker.lorem.sentence();
const MOCK_PUBLISHED_TITLE = rowsFaker.lorem.sentence();
const MOCK_NESTED_TITLE_PATH = 'seo.heading';
const TRANSLATION_METADATA_TYPE = 'translation.metadata';
const MOCK_TITLE_PATH_BY_TYPE = {
  [MOCK_CONTENT_DOCUMENT_TYPE]: MOCK_CONTENT_DOCUMENT_TITLE_PATH,
};

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

async function listRows(titlePathByType: Record<string, string>) {
  return listContentDocumentRows(tenant().id, titlePathByType);
}

describe(listContentDocumentRows, () => {
  it('lists a document with both copies under its draft title, without its body', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestContentDocument({ title: MOCK_DRAFT_TITLE }),
      published: buildTestContentDocument({ title: MOCK_PUBLISHED_TITLE }),
    });

    const rows = await listRows(MOCK_TITLE_PATH_BY_TYPE);

    expect(rows).toEqual([
      {
        id: MOCK_CONTENT_DOCUMENT_ID,
        type: MOCK_CONTENT_DOCUMENT_TYPE,
        language: LOCALE_ISO_CODES.EN,
        title: MOCK_DRAFT_TITLE,
        hasDraft: true,
        hasPublished: true,
        updatedAt: expect.any(Date),
        translationGroupId: undefined,
      },
    ]);
  });

  it('lists a published-only document under its published title', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument({ title: MOCK_PUBLISHED_TITLE }),
    });

    const [row] = await listRows(MOCK_TITLE_PATH_BY_TYPE);

    expect(row).toMatchObject({
      title: MOCK_PUBLISHED_TITLE,
      hasDraft: false,
      hasPublished: true,
    });
  });

  it('returns a localized title as its stored per-language values', async () => {
    const localizedTitle = [
      {
        _key: LOCALE_ISO_CODES.EN,
        language: LOCALE_ISO_CODES.EN,
        value: MOCK_DRAFT_TITLE,
      },
      {
        _key: LOCALE_ISO_CODES.NL,
        language: LOCALE_ISO_CODES.NL,
        value: MOCK_PUBLISHED_TITLE,
      },
    ];
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestContentDocument({ title: localizedTitle }),
    });

    const [row] = await listRows(MOCK_TITLE_PATH_BY_TYPE);

    expect(row?.title).toEqual(localizedTitle);
  });

  it('reads each type’s title from its own path in one call', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestContentDocument({ title: MOCK_DRAFT_TITLE }),
    });
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument({
        _id: MOCK_OTHER_CONTENT_DOCUMENT_ID,
        _type: MOCK_OTHER_TYPE,
        seo: { heading: MOCK_PUBLISHED_TITLE },
      }),
    });

    const rows = await listRows({
      ...MOCK_TITLE_PATH_BY_TYPE,
      [MOCK_OTHER_TYPE]: MOCK_NESTED_TITLE_PATH,
    });

    expect(rows.map(({ id, title }) => ({ id, title }))).toEqual(
      expect.arrayContaining([
        { id: MOCK_CONTENT_DOCUMENT_ID, title: MOCK_DRAFT_TITLE },
        { id: MOCK_OTHER_CONTENT_DOCUMENT_ID, title: MOCK_PUBLISHED_TITLE },
      ]),
    );
  });

  it('lists only the requested types', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestContentDocument({
        _id: MOCK_OTHER_CONTENT_DOCUMENT_ID,
        _type: MOCK_OTHER_TYPE,
      }),
    });

    const rows = await listRows(MOCK_TITLE_PATH_BY_TYPE);

    expect(rows).toEqual([]);
  });

  it('leaves out a document in the trash', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument(),
      deletedAt: MOCK_DELETED_AT,
    });

    const rows = await listRows(MOCK_TITLE_PATH_BY_TYPE);

    expect(rows).toEqual([]);
  });

  it('never lists another tenant’s documents of the same type', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument(),
    });
    await insertTestContentDocument(db(), otherTenantId, {
      published: buildTestContentDocument({
        _id: MOCK_OTHER_CONTENT_DOCUMENT_ID,
      }),
    });

    const rows = await listRows(MOCK_TITLE_PATH_BY_TYPE);

    expect(rows.map(({ id }) => id)).toEqual([MOCK_CONTENT_DOCUMENT_ID]);
  });

  describe('for a published document', () => {
    beforeEach(async () => {
      await insertTestContentDocument(db(), tenant().id, {
        published: buildTestContentDocument(),
      });
    });

    it('returns the id of the translation group a document belongs to', async () => {
      await insertTestContentDocument(db(), tenant().id, {
        published: buildTestContentDocument({
          _id: MOCK_GROUP_ID,
          _type: TRANSLATION_METADATA_TYPE,
          language: undefined,
          translations: [
            {
              _key: LOCALE_ISO_CODES.EN,
              value: { _ref: MOCK_CONTENT_DOCUMENT_ID },
            },
          ],
        }),
      });

      const [row] = await listRows(MOCK_TITLE_PATH_BY_TYPE);

      expect(row?.translationGroupId).toBe(MOCK_GROUP_ID);
    });

    it('returns no rows when no types are asked for', async () => {
      const rows = await listRows({});

      expect(rows).toEqual([]);
    });
  });
});
