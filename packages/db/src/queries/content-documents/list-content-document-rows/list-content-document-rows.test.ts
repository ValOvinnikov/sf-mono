import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_DOCUMENT_TITLE_PATH,
  MOCK_CONTENT_DOCUMENT_TYPE,
  MOCK_DELETED_AT,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestTenant } from '@shinefold/db/testing/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';
import { useQueryTestDb } from '@shinefold/db/testing/query-test-db';
import { useTestTenant } from '@shinefold/db/testing/test-tenant';

import { listContentDocumentRows } from './list-content-document-rows';

vi.mock('@shinefold/db/client');

const rowsFaker = createMockFaker(84031);

const OTHER_TYPE = rowsFaker.word.verb();
const OTHER_ID = rowsFaker.string.uuid();
const GROUP_ID = rowsFaker.string.uuid();
const DRAFT_TITLE = rowsFaker.lorem.sentence();
const PUBLISHED_TITLE = rowsFaker.lorem.sentence();
const NESTED_TITLE_PATH = 'seo.heading';
const TRANSLATION_METADATA_TYPE = 'translation.metadata';
const TITLE_PATH_BY_TYPE = {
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
      draft: buildTestContentDocument({ title: DRAFT_TITLE }),
      published: buildTestContentDocument({ title: PUBLISHED_TITLE }),
    });

    const rows = await listRows(TITLE_PATH_BY_TYPE);

    expect(rows).toEqual([
      {
        id: MOCK_CONTENT_DOCUMENT_ID,
        type: MOCK_CONTENT_DOCUMENT_TYPE,
        language: LOCALE_ISO_CODES.EN,
        title: DRAFT_TITLE,
        hasDraft: true,
        hasPublished: true,
        updatedAt: expect.any(Date),
        translationGroupId: undefined,
      },
    ]);
  });

  it('lists a published-only document under its published title', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument({ title: PUBLISHED_TITLE }),
    });

    const [row] = await listRows(TITLE_PATH_BY_TYPE);

    expect(row).toMatchObject({
      title: PUBLISHED_TITLE,
      hasDraft: false,
      hasPublished: true,
    });
  });

  it('returns a localized title as its stored per-language values', async () => {
    const localizedTitle = [
      {
        _key: LOCALE_ISO_CODES.EN,
        language: LOCALE_ISO_CODES.EN,
        value: DRAFT_TITLE,
      },
      {
        _key: LOCALE_ISO_CODES.NL,
        language: LOCALE_ISO_CODES.NL,
        value: PUBLISHED_TITLE,
      },
    ];
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestContentDocument({ title: localizedTitle }),
    });

    const [row] = await listRows(TITLE_PATH_BY_TYPE);

    expect(row?.title).toEqual(localizedTitle);
  });

  it('reads each type’s title from its own path in one call', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestContentDocument({ title: DRAFT_TITLE }),
    });
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument({
        _id: OTHER_ID,
        _type: OTHER_TYPE,
        seo: { heading: PUBLISHED_TITLE },
      }),
    });

    const rows = await listRows({
      ...TITLE_PATH_BY_TYPE,
      [OTHER_TYPE]: NESTED_TITLE_PATH,
    });

    expect(rows.map(({ id, title }) => ({ id, title }))).toEqual(
      expect.arrayContaining([
        { id: MOCK_CONTENT_DOCUMENT_ID, title: DRAFT_TITLE },
        { id: OTHER_ID, title: PUBLISHED_TITLE },
      ]),
    );
  });

  it('lists only the requested types', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestContentDocument({ _id: OTHER_ID, _type: OTHER_TYPE }),
    });

    const rows = await listRows(TITLE_PATH_BY_TYPE);

    expect(rows).toEqual([]);
  });

  it('leaves out a document in the trash', async () => {
    await insertTestContentDocument(db(), tenant().id, {
      published: buildTestContentDocument(),
      deletedAt: MOCK_DELETED_AT,
    });

    const rows = await listRows(TITLE_PATH_BY_TYPE);

    expect(rows).toEqual([]);
  });

  it('never lists another tenant’s documents of the same type', async () => {
    const { id: otherTenantId } = await insertTestTenant(db());
    await insertTestContentDocument(db(), otherTenantId, {
      published: buildTestContentDocument(),
    });

    const rows = await listRows(TITLE_PATH_BY_TYPE);

    expect(rows).toEqual([]);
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
          _id: GROUP_ID,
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

      const [row] = await listRows(TITLE_PATH_BY_TYPE);

      expect(row?.translationGroupId).toBe(GROUP_ID);
    });

    it('returns no rows when no types are asked for', async () => {
      const rows = await listRows({});

      expect(rows).toEqual([]);
    });
  });
});
