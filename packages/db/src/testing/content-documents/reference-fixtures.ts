import { TEMPLATE_TYPE_PREFIX } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
  MOCK_CONTENT_DOCUMENT_ID,
} from '@shinefold/db/testing/content-documents/fixtures';
import type { TTestDb } from '@shinefold/db/testing/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';

const referenceFaker = createMockFaker(83451);

export const MOCK_REFERENCED_CONTENT_DOCUMENT_ID = referenceFaker.string.uuid();
export const MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID =
  referenceFaker.string.uuid();

export const MOCK_REFERENCES_FIELD = 'related';

export function mockReferringContentDocument(
  toIds: string[],
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return buildTestContentDocument({
    [MOCK_REFERENCES_FIELD]: toIds.map((toId) => ({ _key: toId, _ref: toId })),
    ...overrides,
  });
}

export async function insertTestContentReference(
  db: TTestDb,
  tenantId: string,
  copy: TContentCopy = CONTENT_COPY.PUBLISHED,
  {
    fromId = MOCK_CONTENT_DOCUMENT_ID,
    toId = MOCK_REFERENCED_CONTENT_DOCUMENT_ID,
  }: { fromId?: string; toId?: string } = {},
): Promise<void> {
  await db.insert(schema.contentReferences).values({
    tenantId,
    fromId,
    toId,
    copy,
  });
}

export async function insertTestContentReferenceForEachCopy(
  db: TTestDb,
  tenantId: string,
): Promise<void> {
  await insertTestContentReference(db, tenantId, CONTENT_COPY.DRAFT, {
    toId: MOCK_OTHER_REFERENCED_CONTENT_DOCUMENT_ID,
  });
  await insertTestContentReference(db, tenantId);
}

export async function selectTestContentReferences(db: TTestDb) {
  const { toId, copy } = schema.contentReferences;

  return db
    .select({ toId, copy })
    .from(schema.contentReferences)
    .orderBy(copy, toId);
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

export const MOCK_TEMPLATE_TYPE = `${TEMPLATE_TYPE_PREFIX}${referenceFaker.word.noun()}`;

export async function insertTestReferrer(
  db: TTestDb,
  tenantId: string,
  {
    id,
    publishedToIds,
    draftToIds,
    deletedAt,
    overrides = {},
  }: {
    id: string;
    publishedToIds?: string[];
    draftToIds?: string[];
    deletedAt?: Date;
    overrides?: Partial<TContentDocument>;
  },
): Promise<void> {
  const document = buildTestContentDocument({ _id: id, ...overrides });

  await insertTestContentDocument(db, tenantId, {
    published: publishedToIds && document,
    draft: draftToIds && document,
    deletedAt,
  });

  for (const [copy, toIds = []] of [
    [CONTENT_COPY.PUBLISHED, publishedToIds],
    [CONTENT_COPY.DRAFT, draftToIds],
  ] as const) {
    for (const toId of toIds) {
      await insertTestContentReference(db, tenantId, copy, {
        fromId: id,
        toId,
      });
    }
  }
}
