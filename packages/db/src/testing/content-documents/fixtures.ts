import { LOCALE_ISO_CODES, POST_PAGE_TYPE } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import * as schema from '@shinefold/db/schema';
import type { TTestDb } from '@shinefold/db/testing/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';
import { eq } from 'drizzle-orm';

const contentFaker = createMockFaker(83441);

export const MOCK_CONTENT_DOCUMENT_ID = contentFaker.string.uuid();
export const MOCK_OTHER_CONTENT_DOCUMENT_ID = contentFaker.string.uuid();
const MOCK_DRAFT_ONLY_CONTENT_DOCUMENT_ID = contentFaker.string.uuid();
export const MOCK_TRASHED_CONTENT_DOCUMENT_ID = contentFaker.string.uuid();
export const MOCK_CONTENT_DOCUMENT_TYPE = contentFaker.word.noun();
export const LANDING_PAGE_TYPE = 'page_landing';
export const HOME_PAGE_TYPE = 'page_home';
export const MOCK_DELETED_AT = contentFaker.date.past();
export const MOCK_CONTENT_DOCUMENT_TITLE_PATH = 'title';
export const MOCK_TITLE_PATH_BY_TYPE = {
  [MOCK_CONTENT_DOCUMENT_TYPE]: MOCK_CONTENT_DOCUMENT_TITLE_PATH,
};
export const MOCK_OTHER_TYPE_CONTENT_DOCUMENT_ID = contentFaker.string.uuid();
export const MOCK_OTHER_CONTENT_DOCUMENT_TYPE = `${MOCK_CONTENT_DOCUMENT_TYPE}_${contentFaker.word.noun()}`;

export function buildTestContentDocument(
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return {
    _id: MOCK_CONTENT_DOCUMENT_ID,
    _type: MOCK_CONTENT_DOCUMENT_TYPE,
    language: LOCALE_ISO_CODES.EN,
    [MOCK_CONTENT_DOCUMENT_TITLE_PATH]: contentFaker.lorem.sentence(),
    ...overrides,
  };
}

export async function insertTestContentDocument(
  db: TTestDb,
  tenantId: string,
  copies: Pick<
    typeof schema.contentDocuments.$inferInsert,
    'draft' | 'published' | 'deletedAt' | 'deletedBy' | 'updatedBy'
  >,
): Promise<void> {
  const document = copies.draft ?? copies.published;

  await db.insert(schema.contentDocuments).values({
    tenantId,
    id: document?._id ?? MOCK_CONTENT_DOCUMENT_ID,
    type: document?._type ?? MOCK_CONTENT_DOCUMENT_TYPE,
    language: document?.language ?? null,
    ...copies,
  });
}

export async function readTestContentDocuments(db: TTestDb, tenantId: string) {
  return db
    .select()
    .from(schema.contentDocuments)
    .where(eq(schema.contentDocuments.tenantId, tenantId));
}

export async function readTestContentDocument(db: TTestDb, tenantId: string) {
  const [stored] = await readTestContentDocuments(db, tenantId);

  return stored;
}

function sortById(documents: TContentDocument[]): TContentDocument[] {
  return [...documents].sort((a, b) => (a._id < b._id ? -1 : 1));
}

export async function insertTestContentLibrary(db: TTestDb, tenantId: string) {
  const edited = {
    draft: buildTestContentDocument(),
    published: buildTestContentDocument(),
  };
  const published = buildTestContentDocument({
    _id: MOCK_OTHER_CONTENT_DOCUMENT_ID,
  });
  const draftOnly = buildTestContentDocument({
    _id: MOCK_DRAFT_ONLY_CONTENT_DOCUMENT_ID,
  });

  await insertTestContentDocument(db, tenantId, edited);
  await insertTestContentDocument(db, tenantId, { published });
  await insertTestContentDocument(db, tenantId, { draft: draftOnly });
  await insertTestContentDocument(db, tenantId, {
    published: buildTestContentDocument({
      _id: MOCK_TRASHED_CONTENT_DOCUMENT_ID,
    }),
    deletedAt: MOCK_DELETED_AT,
  });

  return {
    draftCopy: sortById([edited.draft, published, draftOnly]),
    publishedCopy: sortById([edited.published, published]),
  };
}

export async function insertTestPagesAndPosts(db: TTestDb, tenantId: string) {
  const trashedPageId = crypto.randomUUID();

  await insertTestContentDocument(db, tenantId, {
    published: buildTestContentDocument({
      _id: crypto.randomUUID(),
      _type: LANDING_PAGE_TYPE,
    }),
  });
  await insertTestContentDocument(db, tenantId, {
    draft: buildTestContentDocument({
      _id: crypto.randomUUID(),
      _type: POST_PAGE_TYPE,
      language: LOCALE_ISO_CODES.NL,
    }),
  });
  await insertTestContentDocument(db, tenantId, {
    published: buildTestContentDocument({
      _id: crypto.randomUUID(),
      language: undefined,
    }),
  });
  await insertTestContentDocument(db, tenantId, {
    published: buildTestContentDocument({
      _id: trashedPageId,
      _type: LANDING_PAGE_TYPE,
    }),
    deletedAt: MOCK_DELETED_AT,
  });

  return { livePageAndPostCount: 2, trashedPageId };
}
