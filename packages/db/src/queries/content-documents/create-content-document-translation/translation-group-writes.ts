import {
  buildTranslationReference,
  TRANSLATION_METADATA_TYPE,
} from '@shinefold/config/content-model';
import { getDb } from '@shinefold/db/client';
import type { TWrittenDocument } from '@shinefold/db/queries/content-documents/content-document-reference-ctes';
import {
  liveTranslationGroupOf,
  translationGroups,
} from '@shinefold/db/queries/content-documents/translation-group';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { insertSelectRow } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { sqlJsonb } from '@shinefold/db/utils/sql-jsonb/sql-jsonb';
import { and, eq, exists, notExists, sql } from 'drizzle-orm';

import { translationsKeepingLiveEntries } from './translation-group-entries';
import { translationGroupReferenceCtes } from './translation-group-references';
import type { TTranslationSource } from './translation-source';

export type TTranslationGroupWrite = {
  tenantId: string;
  sourceId: string;
  language: string;
  documentId: string;
  type: string;
};

export function translationGroupWriteCtes(
  written: TWrittenDocument,
  source: TTranslationSource,
  { tenantId, sourceId, language, documentId, type }: TTranslationGroupWrite,
) {
  const db = getDb();
  const newEntry = buildTranslationReference(language, documentId, type);
  const wasWritten = exists(db.select({ id: written.id }).from(written));

  const group = db
    .$with('translation_group')
    .as(
      db
        .select({ id: translationGroups.id })
        .from(translationGroups)
        .where(liveTranslationGroupOf(tenantId, sourceId))
        .limit(1),
    );
  const updatedGroup = db.$with('updated_translation_group').as(
    db
      .update(contentDocuments)
      .set({
        published: sql`jsonb_set(${contentDocuments.published}, '{translations}', ${translationsKeepingLiveEntries(tenantId, language)} || jsonb_build_array(${sqlJsonb(newEntry)}))`,
        revision: sql`${contentDocuments.revision} + 1`,
        publishedAt: sql`now()`,
      })
      .where(
        and(
          eq(contentDocuments.tenantId, tenantId),
          eq(contentDocuments.id, sql`(select ${group.id} from ${group})`),
          wasWritten,
        ),
      )
      .returning({
        id: contentDocuments.id,
        published: contentDocuments.published,
      }),
  );
  const groupId = crypto.randomUUID();
  const createdGroup = db.$with('created_translation_group').as(
    db
      .insert(contentDocuments)
      .select(
        db
          .select(
            insertSelectRow(contentDocuments, {
              tenantId,
              id: groupId,
              type: TRANSLATION_METADATA_TYPE,
              language: null,
              published: sql`jsonb_set(${sqlJsonb({
                _id: groupId,
                _type: TRANSLATION_METADATA_TYPE,
                schemaTypes: [type],
                translations: [
                  buildTranslationReference(language, sourceId, type),
                  newEntry,
                ],
              })}, '{translations,0,language}', coalesce(to_jsonb(${source.language}), 'null'::jsonb))`,
              publishedAt: sql`now()`,
            }),
          )
          .from(source)
          .where(and(wasWritten, notExists(db.select().from(group)))),
      )
      .returning({
        id: contentDocuments.id,
        published: contentDocuments.published,
      }),
  );
  const writtenGroup = db.$with('written_translation_group').as(
    db
      .select({ id: updatedGroup.id, published: updatedGroup.published })
      .from(updatedGroup)
      .unionAll(
        db
          .select({ id: createdGroup.id, published: createdGroup.published })
          .from(createdGroup),
      ),
  );
  const groupWrittenCtes = translationGroupReferenceCtes(
    writtenGroup,
    tenantId,
  );

  return [
    group,
    updatedGroup,
    createdGroup,
    writtenGroup,
    ...groupWrittenCtes,
  ] as const;
}
