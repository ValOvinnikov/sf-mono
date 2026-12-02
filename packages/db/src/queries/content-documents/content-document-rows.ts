import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { currentCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  liveTranslationGroupOf,
  translationGroups,
} from '@shinefold/db/queries/content-documents/translation-group';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { isNull as isNullValue } from '@shinefold/utils/primitives';
import { isNotNull, type SQL, sql } from 'drizzle-orm';
import { entries, isEmpty } from 'remeda';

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

type TNullableRowFields = {
  language: TMaybeNull<string>;
  translationGroupId: TMaybeNull<string>;
};

const PATH_SEPARATOR = '.';

function pathSegments(path: string): SQL {
  return sql.join(
    path.split(PATH_SEPARATOR).map((segment) => sql`${segment}`),
    sql`, `,
  );
}

export function jsonAt(document: SQL, path: string): SQL {
  return sql`jsonb_extract_path(${document}, ${pathSegments(path)})`;
}

export function currentCopyJsonAt(path: string): SQL {
  return sql`${jsonAt(currentCopy(), path)}::text`;
}

export function currentCopyTextAt(path: string): SQL<TMaybeNull<string>> {
  return sql<
    TMaybeNull<string>
  >`jsonb_extract_path_text(${currentCopy()}, ${pathSegments(path)})`;
}

export function parseJsonText(value: TMaybeNull<string>): unknown {
  return isNullValue(value) ? undefined : JSON.parse(value);
}

export function caseByType(whens: SQL[]): SQL {
  return sql`case ${contentDocuments.type} ${sql.join(whens, sql` `)} end`;
}

export function titleByType(titlePathByType: Record<string, string>): SQL {
  if (isEmpty(titlePathByType)) return sql`null`;

  const titleCases = entries(titlePathByType).map(
    ([type, titlePath]) =>
      sql`when ${type} then ${currentCopyJsonAt(titlePath)}`,
  );

  return caseByType(titleCases);
}

function translationGroupOf(tenantId: string): SQL<TMaybeNull<string>> {
  return sql`(${getDb()
    .select({ id: translationGroups.id })
    .from(translationGroups)
    .where(liveTranslationGroupOf(tenantId, contentDocuments.id))
    .limit(1)})`;
}

export function contentDocumentRowColumns(tenantId: string, titleJson: SQL) {
  return {
    id: contentDocuments.id,
    type: contentDocuments.type,
    language: contentDocuments.language,
    title: titleJson.mapWith(parseJsonText),
    hasDraft: isNotNull(contentDocuments.draft).mapWith(Boolean),
    hasPublished: isNotNull(contentDocuments.published).mapWith(Boolean),
    updatedAt: contentDocuments.updatedAt,
    translationGroupId: translationGroupOf(tenantId),
  };
}

export function toContentDocumentListRow<TRow extends TNullableRowFields>({
  language,
  translationGroupId,
  ...row
}: TRow): Omit<TRow, keyof TNullableRowFields> &
  Pick<TContentDocumentListRow, keyof TNullableRowFields> {
  return {
    ...row,
    language: language ?? undefined,
    translationGroupId: translationGroupId ?? undefined,
  };
}
