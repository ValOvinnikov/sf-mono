import type { TContentDocument } from '@shinefold/config/types';
import { currentCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { sqlTextArray } from '@shinefold/db/utils/sql-text-array/sql-text-array';
import { type SQL, sql } from 'drizzle-orm';

export function withoutFields(
  document: TContentDocument,
  fields: readonly string[],
): SQL {
  return sql`${sql.param(document, contentDocuments.draft)}::jsonb - ${sqlTextArray(fields)}`;
}

export function withStoredFields(
  document: TContentDocument,
  fields: readonly string[],
): SQL {
  const storedFields = sql`(select jsonb_object_agg(key, value) from jsonb_each(${currentCopy()}) where key = any(${sqlTextArray(fields)}))`;

  return sql`(${withoutFields(document, fields)}) || coalesce(${storedFields}, '{}'::jsonb)`;
}
