import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { isNull as isNullValue } from '@shinefold/utils/primitives';
import {
  and,
  type AnyColumn,
  asc,
  eq,
  inArray,
  isNotNull,
  isNull,
  type SQL,
  sql,
} from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { entries, isEmpty, keys } from 'remeda';

export type TContentDocumentListRow = {
  id: string;
  type: string;
  language: TMaybeUndefined<string>;
  title: unknown;
  hasDraft: boolean;
  hasPublished: boolean;
  updatedAt: Date;
  translationGroupId: TMaybeUndefined<string>;
};

const TRANSLATION_METADATA_TYPE = 'translation.metadata';
const PATH_SEPARATOR = '.';

const translationGroups = alias(contentDocuments, 'translation_groups');

function currentCopy({
  draft,
  published,
}: {
  draft: AnyColumn;
  published: AnyColumn;
}): SQL {
  return sql`coalesce(${draft}, ${published})`;
}

function parseJsonText(value: TMaybeNull<string>): unknown {
  return isNullValue(value) ? undefined : JSON.parse(value);
}

function titleByType(titlePathByType: Record<string, string>): SQL {
  const titleCases = entries(titlePathByType).map(([type, titlePath]) => {
    const pathSegments = titlePath
      .split(PATH_SEPARATOR)
      .map((segment) => sql`${segment}`);

    return sql`when ${type} then jsonb_extract_path(${currentCopy(contentDocuments)}, ${sql.join(pathSegments, sql`, `)})::text`;
  });

  return sql`case ${contentDocuments.type} ${sql.join(titleCases, sql` `)} end`;
}

function translationGroupOf(tenantId: string): SQL<TMaybeNull<string>> {
  const groupMember = sql`jsonb_build_array(jsonb_build_object('value', jsonb_build_object('_ref', ${contentDocuments.id}::text)))`;

  return sql`(${getDb()
    .select({ id: translationGroups.id })
    .from(translationGroups)
    .where(
      and(
        eq(translationGroups.tenantId, tenantId),
        eq(translationGroups.type, TRANSLATION_METADATA_TYPE),
        isNull(translationGroups.deletedAt),
        sql`${currentCopy(translationGroups)} -> 'translations' @> ${groupMember}`,
      ),
    )
    .limit(1)})`;
}

export async function listContentDocumentRows(
  tenantId: string,
  titlePathByType: Record<string, string>,
): Promise<TContentDocumentListRow[]> {
  if (isEmpty(titlePathByType)) {
    return [];
  }

  const rows = await getDb()
    .select({
      id: contentDocuments.id,
      type: contentDocuments.type,
      language: contentDocuments.language,
      title: titleByType(titlePathByType).mapWith(parseJsonText),
      hasDraft: isNotNull(contentDocuments.draft).mapWith(Boolean),
      hasPublished: isNotNull(contentDocuments.published).mapWith(Boolean),
      updatedAt: contentDocuments.updatedAt,
      translationGroupId: translationGroupOf(tenantId),
    })
    .from(contentDocuments)
    .where(
      and(
        eq(contentDocuments.tenantId, tenantId),
        isNull(contentDocuments.deletedAt),
        inArray(contentDocuments.type, keys(titlePathByType)),
      ),
    )
    .orderBy(asc(contentDocuments.id));

  return rows.map(({ language, translationGroupId, ...row }) => ({
    ...row,
    language: language ?? undefined,
    translationGroupId: translationGroupId ?? undefined,
  }));
}
