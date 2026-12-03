import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import {
  copyOf,
  liveDocumentsWithCopy,
} from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  missingLanguagesColumn,
  type TContentLanguages,
  toMissingLanguages,
} from '@shinefold/db/queries/content-documents/content-document-missing-languages';
import {
  caseByType,
  contentDocumentRowColumns,
  jsonAt,
  parseJsonText,
  type TContentDocumentListRow,
  titleByType,
  toContentDocumentListRow,
} from '@shinefold/db/queries/content-documents/content-document-rows';
import { users } from '@shinefold/db/schema/auth';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { decryptOptionalPersonalValue } from '@shinefold/db/utils/personal-data/personal-data';
import { isNull, isPlainObject } from '@shinefold/utils/primitives';
import { and, asc, eq, inArray, type SQL, sql } from 'drizzle-orm';
import { entries, flatMap, isEmpty, keys, pickBy } from 'remeda';

export type TContentListValue = {
  path: string;
  copy: TContentCopy;
};

export type TContentListRowWithValues = TContentDocumentListRow & {
  createdAt: Date;
  updatedByName: TMaybeUndefined<string>;
  values: TMaybeUndefined<Record<string, unknown>>;
  missingLanguages: TMaybeUndefined<TLocaleIsoCode[]>;
};

type TValuesByType = Record<string, Record<string, TContentListValue>>;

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

  return isEmpty(whens) ? sql`${null}` : sql`(${caseByType(whens)})::text`;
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
  contentLanguages?: TContentLanguages,
): Promise<TContentListRowWithValues[]> {
  if (isEmpty(titlePathByType)) {
    return [];
  }

  const rows = await getDb()
    .select({
      ...contentDocumentRowColumns(tenantId, titleByType(titlePathByType)),
      createdAt: contentDocuments.createdAt,
      updatedByNameEncrypted: users.nameEncrypted,
      valuesJson: valuesByTypeColumn(valuesByType),
      missingLanguagesJson: missingLanguagesColumn(contentLanguages),
    })
    .from(contentDocuments)
    .leftJoin(users, eq(contentDocuments.updatedBy, users.id))
    .where(
      and(
        liveDocumentsWithCopy(tenantId, CONTENT_COPY.DRAFT),
        inArray(contentDocuments.type, keys(titlePathByType)),
      ),
    )
    .orderBy(asc(contentDocuments.id));

  return rows.map(
    ({ valuesJson, missingLanguagesJson, updatedByNameEncrypted, ...row }) => ({
      ...toContentDocumentListRow(row),
      updatedByName:
        decryptOptionalPersonalValue(updatedByNameEncrypted) ?? undefined,
      values: toValues(valuesJson),
      missingLanguages: toMissingLanguages(
        missingLanguagesJson,
        contentLanguages,
      ),
    }),
  );
}
