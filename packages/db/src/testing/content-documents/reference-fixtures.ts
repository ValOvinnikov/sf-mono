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
