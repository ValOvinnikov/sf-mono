import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import {
  contentDocumentReferenceCtes,
  writtenDocumentColumns,
} from '@shinefold/db/queries/content-documents/content-document-reference-ctes';
import {
  listContentDocumentTranslations,
  type TContentDocumentTranslation,
} from '@shinefold/db/queries/content-documents/list-content-document-translations';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { insertSelectRow } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { notExists } from 'drizzle-orm';

import { translationGroupWriteCtes } from './translation-group-writes';
import {
  existingTranslationCte,
  translationSourceCte,
} from './translation-source';

export type TTranslationDocument = TContentDocument & { language: string };

export type TCreateContentDocumentTranslationResult = TResult<
  { revision: number },
  TMaybeUndefined<TContentDocumentTranslation>
>;

// One statement, because `neon-http` has no transactions: a translation is never written without its link in the group.
async function writeTranslation(
  tenantId: string,
  sourceId: string,
  document: TTranslationDocument,
  userId: string,
): Promise<TMaybeUndefined<{ revision: number }>> {
  const db = getDb();
  const { _id: documentId, _type: type, language } = document;
  const source = translationSourceCte(tenantId, sourceId, type);
  const existing = existingTranslationCte(tenantId, sourceId, type, language);
  const written = db.$with('written').as(
    db
      .insert(contentDocuments)
      .select(
        db
          .select(
            insertSelectRow(contentDocuments, {
              tenantId,
              id: documentId,
              type,
              language,
              draft: document,
              updatedBy: userId,
            }),
          )
          .from(source)
          .where(notExists(db.select().from(existing))),
      )
      .onConflictDoNothing()
      .returning(writtenDocumentColumns),
  );

  const [row] = await db
    .with(
      source,
      existing,
      written,
      ...contentDocumentReferenceCtes(written, [document], {
        copy: CONTENT_COPY.DRAFT,
        isDraftCleared: false,
      }),
      ...translationGroupWriteCtes(written, source, {
        tenantId,
        sourceId,
        language,
        documentId,
        type,
      }),
    )
    .select({ revision: written.revision })
    .from(written);

  return row;
}

export async function createContentDocumentTranslation(
  tenantId: string,
  sourceId: string,
  document: TTranslationDocument,
  userId: string,
): Promise<TCreateContentDocumentTranslationResult> {
  const written = await writeTranslation(tenantId, sourceId, document, userId);
  if (written) return okResult(written);

  const translations = await listContentDocumentTranslations(
    tenantId,
    sourceId,
  );

  return errorResult(
    translations.find(({ language }) => language === document.language),
  );
}
