import { getDb } from '@shinefold/db/client';
import { translationsOf } from '@shinefold/db/queries/content-documents/translation-group';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, eq, exists, type SQL, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

const translationMembers = alias(contentDocuments, 'translation_members');
const entry = sql.identifier('entry');

export function asJsonb(value: unknown): SQL {
  return sql`${JSON.stringify(value)}::jsonb`;
}

export function translationsKeepingLiveEntries(
  tenantId: string,
  language: string,
) {
  const isLive = exists(
    getDb()
      .select({ id: translationMembers.id })
      .from(translationMembers)
      .where(
        and(
          eq(translationMembers.tenantId, tenantId),
          sql`${translationMembers.id} = ${entry} -> 'value' ->> '_ref'`,
        ),
      ),
  );

  return sql`(select coalesce(jsonb_agg(${entry}), '[]'::jsonb) from jsonb_array_elements(${translationsOf(sql`${contentDocuments.published}`)}) as ${entry} where ${entry} ->> 'language' is distinct from ${language} or ${isLive})`;
}
