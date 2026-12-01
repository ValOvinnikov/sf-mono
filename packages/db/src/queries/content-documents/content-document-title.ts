import type { TMaybeNull } from '@shinefold/config/types';
import { currentCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { isNull } from '@shinefold/utils/primitives';
import { type SQL, sql } from 'drizzle-orm';
import { entries, isEmpty } from 'remeda';

const PATH_SEPARATOR = '.';

function parseJsonText(value: TMaybeNull<string>): unknown {
  return isNull(value) ? undefined : JSON.parse(value);
}

export function previewTitleColumn(
  titlePathByType: Record<string, string>,
): SQL<unknown> {
  if (isEmpty(titlePathByType)) return sql<unknown>`null`;

  const titleCases = entries(titlePathByType).map(([type, titlePath]) => {
    const pathSegments = titlePath
      .split(PATH_SEPARATOR)
      .map((segment) => sql`${segment}`);

    return sql`when ${type} then jsonb_extract_path(${currentCopy()}, ${sql.join(pathSegments, sql`, `)})::text`;
  });

  return sql`case ${contentDocuments.type} ${sql.join(titleCases, sql` `)} end`.mapWith(
    parseJsonText,
  );
}
