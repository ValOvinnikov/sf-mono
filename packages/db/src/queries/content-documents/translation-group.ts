import { DOCUMENT_KIND, TRANSLATED_PAGES } from '@shinefold/config/constants';
import { TRANSLATION_METADATA_TYPE } from '@shinefold/config/content-model';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { currentCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import {
  and,
  type AnyColumn,
  eq,
  exists,
  isNull,
  type SQL,
  sql,
} from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

export const translationGroups = alias(contentDocuments, 'translation_groups');

export function isOnePerLanguageType(type: string): boolean {
  return TRANSLATED_PAGES.some(
    (page) =>
      page.type === type && page.kind === DOCUMENT_KIND.ONE_PER_LANGUAGE,
  );
}

export function translationsOf(document: SQL): SQL {
  return sql`${document} -> 'translations'`;
}

export function hasTranslation(
  translations: SQL,
  documentId: SQL | AnyColumn | string,
): SQL {
  return sql`${translations} @> jsonb_build_array(jsonb_build_object('value', jsonb_build_object('_ref', ${documentId}::text)))`;
}

export function liveTranslationGroupOf(
  tenantId: string,
  documentId: SQL | AnyColumn | string,
): TMaybeUndefined<SQL> {
  return and(
    eq(translationGroups.tenantId, tenantId),
    eq(translationGroups.type, TRANSLATION_METADATA_TYPE),
    isNull(translationGroups.deletedAt),
    hasTranslation(translationsOf(currentCopy(translationGroups)), documentId),
  );
}

export function isTranslationGroupMember(
  tenantId: string,
  sourceId: string,
): SQL {
  return exists(
    getDb()
      .select({ id: translationGroups.id })
      .from(translationGroups)
      .where(
        and(
          liveTranslationGroupOf(tenantId, sourceId),
          hasTranslation(
            translationsOf(currentCopy(translationGroups)),
            contentDocuments.id,
          ),
        ),
      ),
  );
}

export async function findTranslationGroup(
  tenantId: string,
  documentId: string,
): Promise<TMaybeUndefined<TContentDocument>> {
  const [group] = await getDb()
    .select({
      document: currentCopy(translationGroups).mapWith(
        translationGroups.published,
      ),
    })
    .from(translationGroups)
    .where(liveTranslationGroupOf(tenantId, documentId))
    .limit(1);

  return group?.document;
}
