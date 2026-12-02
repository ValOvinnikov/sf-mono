import type { TDb } from '@shinefold/db/client';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq, isNull, type SQL, sql } from 'drizzle-orm';
import { uniqueBy } from 'remeda';

export type TStarterContentRemoval = { documentId: string; revision: number };

export type TStarterContentUnlink = TStarterContentRemoval & {
  field: string;
  keys: string[];
};

function textArray(values: string[]): SQL {
  return sql`array[${sql.join(
    values.map((value) => sql`${value}::text`),
    sql`, `,
  )}]::text[]`;
}

// `values` cannot be empty, so an empty list becomes one all-null row the CTE filters out.
function valuesRows(rows: SQL[], emptyRow: SQL): SQL {
  return hasArrayGotItems(rows) ? sql.join(rows, sql`, `) : emptyRow;
}

export function removalsCte(db: TDb, removals: TStarterContentRemoval[]) {
  const rows = valuesRows(
    removals.map(
      ({ documentId, revision }) =>
        sql`(${documentId}::text, ${revision}::integer)`,
    ),
    sql`(null::text, null::integer)`,
  );

  return db.$with('removals').as(
    db
      .select({
        documentId: sql<string>`removal.document_id`.as('removal_document_id'),
        revision: sql<number>`removal.revision`.as('removal_revision'),
      })
      .from(sql`(values ${rows}) as removal(document_id, revision)`)
      .where(sql`removal.document_id is not null`),
  );
}

export function unlinksCte(db: TDb, unlinks: TStarterContentUnlink[]) {
  const rows = valuesRows(
    unlinks.map(
      ({ documentId, revision, field, keys }) =>
        sql`(${documentId}::text, ${revision}::integer, ${field}::text, ${textArray(keys)})`,
    ),
    sql`(null::text, null::integer, null::text, null::text[])`,
  );

  return db.$with('unlinks').as(
    db
      .select({
        documentId: sql<string>`unlink.document_id`.as('unlink_document_id'),
        revision: sql<number>`unlink.revision`.as('unlink_revision'),
        field: sql<string>`unlink.field`.as('unlink_field'),
        keys: sql<string[]>`unlink.keys`.as('unlink_keys'),
      })
      .from(sql`(values ${rows}) as unlink(document_id, revision, field, keys)`)
      .where(sql`unlink.document_id is not null`),
  );
}

export function verdictCte(
  db: TDb,
  tenantId: string,
  listed: TStarterContentRemoval[],
) {
  const pairs = uniqueBy(
    listed,
    ({ documentId, revision }) => `${revision}:${documentId}`,
  );
  const matches = sql.join(
    pairs.map(
      ({ documentId, revision }) =>
        sql`(${contentDocuments.id} = ${documentId} and ${contentDocuments.revision} = ${revision})`,
    ),
    sql` or `,
  );

  return db.$with('verdict').as(
    db
      .select({
        isCurrent: sql<boolean>`count(*) = ${pairs.length}`.as('is_current'),
      })
      .from(contentDocuments)
      .where(
        and(
          eq(contentDocuments.tenantId, tenantId),
          isNull(contentDocuments.deletedAt),
          sql`(${matches})`,
        ),
      ),
  );
}

export function withoutMembers(copy: SQL, field: SQL, keys: SQL): SQL {
  const members = sql`${copy} -> ${field}`;

  return sql`case when jsonb_typeof(${members}) = 'array' then jsonb_set(${copy}, array[${field}], coalesce((select jsonb_agg(element.member order by element.position) from jsonb_array_elements(${members}) with ordinality as element(member, position) where not coalesce(element.member ->> '_key' = any(${keys}), false)), '[]'::jsonb)) else ${copy} end`;
}
