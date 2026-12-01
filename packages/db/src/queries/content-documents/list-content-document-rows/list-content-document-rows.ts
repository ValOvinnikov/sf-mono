import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import {
  copyOf,
  liveDocumentsWithCopy,
} from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  contentDocumentRowColumns,
  currentCopyJsonAt,
  jsonAt,
  parseJsonText,
  type TContentDocumentListRow,
  toContentDocumentListRow,
} from '@shinefold/db/queries/content-documents/content-document-rows';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { isNull, isPlainObject } from '@shinefold/utils/primitives';
import { and, asc, inArray, type SQL, sql } from 'drizzle-orm';
import { entries, flatMap, isEmpty, keys, pickBy } from 'remeda';

export type TContentListValue = {
  path: string;
  copy: TContentCopy;
};

export type TContentListRowWithValues = TContentDocumentListRow & {
  values: TMaybeUndefined<Record<string, unknown>>;
};

type TValuesByType = Record<string, Record<string, TContentListValue>>;

function caseByType(whens: SQL[]): SQL {
  return sql`case ${contentDocuments.type} ${sql.join(whens, sql` `)} end`;
}

function titleByType(titlePathByType: Record<string, string>): SQL {
  return caseByType(
    entries(titlePathByType).map(
      ([type, titlePath]) =>
        sql`when ${type} then ${currentCopyJsonAt(titlePath)}`,
    ),
  );
}

function valuesObject(values: Record<string, TContentListValue>): SQL {
  const pairs = entries(values).map(
    ([name, { path, copy }]) =>
      sql`${name}::text, ${jsonAt(copyOf(copy), path)}`,
  );

  return sql`jsonb_build_object(${sql.join(pairs, sql`, `)})`;
}

function valuesByTypeColumn(
  valuesByType: TValuesByType,
): SQL<TMaybeNull<string>> {
  const whens = flatMap(entries(valuesByType), ([type, values]) =>
    isEmpty(values) ? [] : [sql`when ${type} then ${valuesObject(values)}`],
  );

  return isEmpty(whens) ? sql`null` : sql`(${caseByType(whens)})::text`;
}

function toValues(
  valuesJson: TMaybeNull<string>,
): TContentListRowWithValues['values'] {
  const values = parseJsonText(valuesJson);

  return isPlainObject(values)
    ? pickBy(values, (value) => !isNull(value))
    : undefined;
}

export async function listContentDocumentRows(
  tenantId: string,
  titlePathByType: Record<string, string>,
  valuesByType: TValuesByType = {},
): Promise<TContentListRowWithValues[]> {
  if (isEmpty(titlePathByType)) {
    return [];
  }

  const rows = await getDb()
    .select({
      ...contentDocumentRowColumns(tenantId, titleByType(titlePathByType)),
      valuesJson: valuesByTypeColumn(valuesByType),
    })
    .from(contentDocuments)
    .where(
      and(
        liveDocumentsWithCopy(tenantId, CONTENT_COPY.DRAFT),
        inArray(contentDocuments.type, keys(titlePathByType)),
      ),
    )
    .orderBy(asc(contentDocuments.id));

  return rows.map(({ valuesJson: rowValuesJson, ...row }) => ({
    ...toContentDocumentListRow(row),
    values: toValues(rowValuesJson),
  }));
}
