import { TRANSLATION_METADATA_TYPE } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import * as schema from '@shinefold/db/schema';
import {
  buildTestContentDocument,
  insertTestContentDocument,
} from '@shinefold/db/testing/content-documents/fixtures';
import { insertTestContentReference } from '@shinefold/db/testing/content-documents/reference-fixtures';
import { mockTranslationGroup } from '@shinefold/db/testing/content-rules/fixtures';
import type { TTestDb } from '@shinefold/db/testing/fixtures';
import { and, eq } from 'drizzle-orm';

export type TMockTranslation = { id: string; language: string };

export function mockTranslation(language: string): TMockTranslation {
  return { id: crypto.randomUUID(), language };
}

export async function insertTestTranslatedPage(
  db: TTestDb,
  tenantId: string,
  { id, language }: TMockTranslation,
  type: string,
  copies: Partial<
    Pick<typeof schema.contentDocuments.$inferInsert, 'deletedAt'>
  > & { hasDraft?: boolean } = {},
): Promise<TContentDocument> {
  const { hasDraft = false, deletedAt } = copies;
  const page = buildTestContentDocument({ _id: id, _type: type, language });

  await insertTestContentDocument(db, tenantId, {
    published: page,
    draft: hasDraft ? page : undefined,
    deletedAt,
  });

  return page;
}

export async function insertTestTranslationGroup(
  db: TTestDb,
  tenantId: string,
  translations: TMockTranslation[],
  type: string,
): Promise<TContentDocument> {
  const group = {
    ...mockTranslationGroup(
      translations.map(({ id, language }) =>
        buildTestContentDocument({ _id: id, _type: type, language }),
      ),
    ),
    schemaTypes: [type],
  };

  await insertTestContentDocument(db, tenantId, { published: group });
  for (const { id } of translations) {
    await insertTestContentReference(db, tenantId, CONTENT_COPY.PUBLISHED, {
      fromId: group._id,
      toId: id,
    });
  }

  return group;
}

export async function readTestTranslationGroups(db: TTestDb, tenantId: string) {
  return db
    .select({
      id: schema.contentDocuments.id,
      published: schema.contentDocuments.published,
      draft: schema.contentDocuments.draft,
    })
    .from(schema.contentDocuments)
    .where(
      and(
        eq(schema.contentDocuments.tenantId, tenantId),
        eq(schema.contentDocuments.type, TRANSLATION_METADATA_TYPE),
      ),
    );
}

export async function readTestGroupReferenceIds(
  db: TTestDb,
  tenantId: string,
  groupId: string,
): Promise<string[]> {
  const references = await db
    .select({ toId: schema.contentReferences.toId })
    .from(schema.contentReferences)
    .where(
      and(
        eq(schema.contentReferences.tenantId, tenantId),
        eq(schema.contentReferences.fromId, groupId),
        eq(schema.contentReferences.copy, CONTENT_COPY.PUBLISHED),
      ),
    );

  return references.map(({ toId }) => toId).sort();
}
