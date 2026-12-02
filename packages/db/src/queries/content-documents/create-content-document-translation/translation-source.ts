import { getDb } from '@shinefold/db/client';
import { translationsOfSource } from '@shinefold/db/queries/content-documents/list-content-document-translations';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, eq, isNull } from 'drizzle-orm';

export type TTranslationSource = ReturnType<typeof translationSourceCte>;

export function translationSourceCte(
  tenantId: string,
  sourceId: string,
  type: string,
) {
  const db = getDb();

  return db.$with('translation_source').as(
    db
      .select({ language: contentDocuments.language })
      .from(contentDocuments)
      .where(
        and(
          eq(contentDocuments.tenantId, tenantId),
          eq(contentDocuments.id, sourceId),
          eq(contentDocuments.type, type),
          isNull(contentDocuments.deletedAt),
        ),
      ),
  );
}

export function existingTranslationCte(
  tenantId: string,
  sourceId: string,
  type: string,
  language: string,
) {
  const db = getDb();

  return db.$with('existing_translation').as(
    db
      .select({ id: contentDocuments.id })
      .from(contentDocuments)
      .where(
        and(
          translationsOfSource(tenantId, sourceId, type),
          eq(contentDocuments.language, language),
        ),
      ),
  );
}
