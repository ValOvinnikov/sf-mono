import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import type { TTestDb } from '@shinefold/db/testing/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';

const contentFaker = createMockFaker(83441);

export const MOCK_CONTENT_DOCUMENT_ID = contentFaker.string.uuid();
const MOCK_OTHER_CONTENT_DOCUMENT_ID = contentFaker.string.uuid();
const MOCK_DRAFT_ONLY_CONTENT_DOCUMENT_ID = contentFaker.string.uuid();
const MOCK_TRASHED_CONTENT_DOCUMENT_ID = contentFaker.string.uuid();
export const MOCK_REFERENCED_CONTENT_DOCUMENT_ID = contentFaker.string.uuid();
export const MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID =
  contentFaker.string.uuid();
export const MOCK_CONTENT_DOCUMENT_TYPE = contentFaker.word.noun();
export const MOCK_DELETED_AT = contentFaker.date.past();

export function buildTestContentDocument(
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return {
    _id: MOCK_CONTENT_DOCUMENT_ID,
    _type: MOCK_CONTENT_DOCUMENT_TYPE,
    language: LOCALE_ISO_CODES.EN,
    title: contentFaker.lorem.sentence(),
    ...overrides,
  };
}

export function mockReferringContentDocument(
  toIds: string[],
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return buildTestContentDocument({
    related: toIds.map((toId) => ({ _key: toId, _ref: toId })),
    ...overrides,
  });
}

export async function insertTestContentReference(
  db: TTestDb,
  tenantId: string,
  copy: TContentCopy = CONTENT_COPY.PUBLISHED,
): Promise<void> {
  await db.insert(schema.contentReferences).values({
    tenantId,
    fromId: MOCK_CONTENT_DOCUMENT_ID,
    toId: MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
    copy,
  });
}

export async function selectTestContentReferences(db: TTestDb) {
  const { toId, copy } = schema.contentReferences;

  return db
    .select({ toId, copy })
    .from(schema.contentReferences)
    .orderBy(copy, toId);
}

export async function insertTestContentDocument(
  db: TTestDb,
  tenantId: string,
  copies: Pick<
    typeof schema.contentDocuments.$inferInsert,
    'draft' | 'published' | 'deletedAt' | 'deletedBy'
  >,
): Promise<void> {
  const document = copies.draft ?? copies.published;

  await db.insert(schema.contentDocuments).values({
    tenantId,
    id: document?._id ?? MOCK_CONTENT_DOCUMENT_ID,
    type: document?._type ?? MOCK_CONTENT_DOCUMENT_TYPE,
    ...copies,
  });
}

export async function insertTestEditedContentDocumentWithDraftReference(
  db: TTestDb,
  tenantId: string,
): Promise<void> {
  await insertTestContentDocument(db, tenantId, {
    draft: buildTestContentDocument(),
    published: buildTestContentDocument(),
  });
  await insertTestContentReference(db, tenantId, CONTENT_COPY.DRAFT);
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
