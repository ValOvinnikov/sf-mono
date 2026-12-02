import type { TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import {
  hasDraftCopy,
  hasPublishedCopy,
} from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  isOnePerLanguageType,
  isTranslationGroupMember,
} from '@shinefold/db/queries/content-documents/translation-group';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, eq, isNotNull, or, type SQL } from 'drizzle-orm';

export type TContentDocumentTranslation = {
  id: string;
  language: TMaybeUndefined<string>;
  hasDraft: boolean;
  hasPublished: boolean;
  isInTrash: boolean;
};

export function translationsOfSource(
  tenantId: string,
  sourceId: string,
  type: string,
): TMaybeUndefined<SQL> {
  return and(
    eq(contentDocuments.tenantId, tenantId),
    eq(contentDocuments.type, type),
    isOnePerLanguageType(type)
      ? undefined
      : or(
          eq(contentDocuments.id, sourceId),
          isTranslationGroupMember(tenantId, sourceId),
        ),
  );
}

export async function listContentDocumentTranslations(
  tenantId: string,
  id: string,
): Promise<TContentDocumentTranslation[]> {
  const db = getDb();
  const [source] = await db
    .select({ type: contentDocuments.type })
    .from(contentDocuments)
    .where(
      and(eq(contentDocuments.tenantId, tenantId), eq(contentDocuments.id, id)),
    );
  if (!source) return [];

  const translations = await db
    .select({
      id: contentDocuments.id,
      language: contentDocuments.language,
      hasDraft: hasDraftCopy,
      hasPublished: hasPublishedCopy,
      isInTrash: isNotNull(contentDocuments.deletedAt).mapWith(Boolean),
    })
    .from(contentDocuments)
    .where(translationsOfSource(tenantId, id, source.type))
    .orderBy(contentDocuments.language, contentDocuments.id);

  return translations.map(({ language, ...translation }) => ({
    ...translation,
    language: language ?? undefined,
  }));
}
