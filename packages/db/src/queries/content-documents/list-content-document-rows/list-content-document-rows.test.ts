import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { TRANSLATION_METADATA_TYPE } from '@shinefold/config/content-model';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { userPersonalColumns } from '@shinefold/db/queries/users/user-personal-data/user-personal-data';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_DOCUMENT_TITLE_PATH,
  MOCK_CONTENT_DOCUMENT_TYPE,
  MOCK_DELETED_AT,
  MOCK_OTHER_CONTENT_DOCUMENT_ID,
  MOCK_TITLE_PATH_BY_TYPE,
} from '@shinefold/db/testing/content-documents/fixtures';
import {
  insertTestTenant,
  insertTestUser,
  MOCK_USER_EMAIL,
  MOCK_USER_NAME,
} from '@shinefold/db/testing/fixtures';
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
const MOCK_PUBLISHED_DATE = rowsFaker.date.past().toISOString();
const MOCK_DRAFT_DATE = rowsFaker.date.future().toISOString();
const MOCK_PUBLISHED_TOPIC_ID = rowsFaker.string.uuid();
const MOCK_DRAFT_TOPIC_ID = rowsFaker.string.uuid();
const MOCK_VALUES_BY_TYPE = {
  [MOCK_CONTENT_DOCUMENT_TYPE]: {
    publishedAt: { path: 'publishedAt', copy: CONTENT_COPY.PUBLISHED },
    topicId: { path: 'topic._ref', copy: CONTENT_COPY.DRAFT },
  },
};

const db = useQueryTestDb();
const tenant = useTestTenant(db);

afterEach(async () => {
  await db().delete(schema.contentDocuments);
});

async function listRows(titlePathByType: Record<string, string>) {
  return listContentDocumentRows(tenant().id, titlePathByType);
}

async function listRowsWithValues() {
  return listContentDocumentRows(
    tenant().id,
    { ...MOCK_TITLE_PATH_BY_TYPE, [MOCK_OTHER_TYPE]: MOCK_NESTED_TITLE_PATH },
    MOCK_VALUES_BY_TYPE,
  );
}

function buildTestPost(publishedAt: string, topicId: string) {
  return buildTestContentDocument({
    publishedAt,
    topic: { _ref: topicId },
  });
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
        createdAt: expect.any(Date),
        updatedByName: undefined,
        translationGroupId: undefined,
      },
    ]);
  });

  it('returns the name of whoever last saved a document', async () => {
    const { id: userId } = await insertTestUser(
      db(),
      userPersonalColumns({ email: MOCK_USER_EMAIL, name: MOCK_USER_NAME }),
    );
    await insertTestContentDocument(db(), tenant().id, {
      draft: buildTestContentDocument(),
      updatedBy: userId,
    });

    const [row] = await listRows(MOCK_TITLE_PATH_BY_TYPE);

    expect(row?.updatedByName).toBe(MOCK_USER_NAME);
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
  describe('with named values', () => {
    it('reads each value from its own copy of a changed document, without its body', async () => {
      const draft = buildTestPost(MOCK_DRAFT_DATE, MOCK_DRAFT_TOPIC_ID);
      await insertTestContentDocument(db(), tenant().id, {
        draft,
        published: buildTestPost(MOCK_PUBLISHED_DATE, MOCK_PUBLISHED_TOPIC_ID),
      });

      const rows = await listRowsWithValues();

      expect(rows).toEqual([
        {
          id: MOCK_CONTENT_DOCUMENT_ID,
          type: MOCK_CONTENT_DOCUMENT_TYPE,
          language: LOCALE_ISO_CODES.EN,
          title: draft[MOCK_CONTENT_DOCUMENT_TITLE_PATH],
          hasDraft: true,
          hasPublished: true,
          updatedAt: expect.any(Date),
          createdAt: expect.any(Date),
          updatedByName: undefined,
          translationGroupId: undefined,
          values: {
            publishedAt: MOCK_PUBLISHED_DATE,
            topicId: MOCK_DRAFT_TOPIC_ID,
          },
        },
      ]);
    });

    it('reads a current-copy value from the published copy of a published-only document', async () => {
      await insertTestContentDocument(db(), tenant().id, {
        published: buildTestPost(MOCK_PUBLISHED_DATE, MOCK_PUBLISHED_TOPIC_ID),
      });

      const [row] = await listRowsWithValues();

      expect(row?.values).toEqual({
        publishedAt: MOCK_PUBLISHED_DATE,
        topicId: MOCK_PUBLISHED_TOPIC_ID,
      });
    });

    it('returns no published-copy value for a draft-only document', async () => {
      await insertTestContentDocument(db(), tenant().id, {
        draft: buildTestPost(MOCK_DRAFT_DATE, MOCK_DRAFT_TOPIC_ID),
      });

      const [row] = await listRowsWithValues();

      expect(row?.values).toStrictEqual({ topicId: MOCK_DRAFT_TOPIC_ID });
    });

    it('returns no value whose path is absent', async () => {
      await insertTestContentDocument(db(), tenant().id, {
        published: buildTestContentDocument(),
      });

      const [row] = await listRowsWithValues();

      expect(row?.values).toStrictEqual({});
    });

    it('returns a value as stored when it is not text', async () => {
      const topic = { _ref: MOCK_PUBLISHED_TOPIC_ID };
      await insertTestContentDocument(db(), tenant().id, {
        published: buildTestContentDocument({ topic }),
      });

      const [row] = await listContentDocumentRows(
        tenant().id,
        MOCK_TITLE_PATH_BY_TYPE,
        {
          [MOCK_CONTENT_DOCUMENT_TYPE]: {
            topic: { path: 'topic', copy: CONTENT_COPY.PUBLISHED },
          },
        },
      );

      expect(row?.values).toEqual({ topic });
    });

    it('returns a row of a type that asks for no values as it would without them', async () => {
      const published = buildTestContentDocument({
        _id: MOCK_OTHER_CONTENT_DOCUMENT_ID,
        _type: MOCK_OTHER_TYPE,
        seo: { heading: MOCK_PUBLISHED_TITLE },
      });
      await insertTestContentDocument(db(), tenant().id, { published });

      const [withValues] = await listRowsWithValues();
      const [withoutValues] = await listRows({
        [MOCK_OTHER_TYPE]: MOCK_NESTED_TITLE_PATH,
      });

      expect(withValues).toStrictEqual(withoutValues);
      expect(withValues?.values).toBeUndefined();
    });

    it('never lists another tenant’s documents', async () => {
      const { id: otherTenantId } = await insertTestTenant(db());
      await insertTestContentDocument(db(), otherTenantId, {
        published: buildTestPost(MOCK_PUBLISHED_DATE, MOCK_PUBLISHED_TOPIC_ID),
      });

      const rows = await listRowsWithValues();

      expect(rows).toEqual([]);
    });
  });
});
