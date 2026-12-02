import type { TDb } from '@shinefold/db/client';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq, isNull, type SQL, sql } from 'drizzle-orm';
import {
  groupBy,
  groupByProp,
  mapValues,
  unique,
  uniqueBy,
  values,
} from 'remeda';

export type TStarterContentRemoval = { documentId: string; revision: number };

export type TStarterContentUnlink = TStarterContentRemoval & {
  field: string;
  keys: string[];
};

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

type TMembersByField = Record<string, string[]>;

function membersByDocument(
  unlinks: TStarterContentUnlink[],
): (TStarterContentRemoval & { membersByField: TMembersByField })[] {
  return values(
    groupBy(unlinks, ({ documentId, revision }) => `${revision}:${documentId}`),
  ).map((listed) => ({
    documentId: listed[0].documentId,
    revision: listed[0].revision,
    membersByField: mapValues(groupByProp(listed, 'field'), (fieldUnlinks) =>
      unique(fieldUnlinks.flatMap(({ keys }) => keys)),
    ),
  }));
}

export function unlinksCte(db: TDb, unlinks: TStarterContentUnlink[]) {
  const rows = valuesRows(
    membersByDocument(unlinks).map(
      ({ documentId, revision, membersByField }) =>
        sql`(${documentId}::text, ${revision}::integer, ${JSON.stringify(membersByField)}::jsonb)`,
    ),
    sql`(null::text, null::integer, null::jsonb)`,
  );

  return db.$with('unlinks').as(
    db
      .select({
        documentId: sql<string>`unlink.document_id`.as('unlink_document_id'),
        revision: sql<number>`unlink.revision`.as('unlink_revision'),
        membersByField: sql`unlink.members_by_field`.as(
          'unlink_members_by_field',
        ),
      })
      .from(
        sql`(values ${rows}) as unlink(document_id, revision, members_by_field)`,
      )
      .where(sql`unlink.document_id is not null`),
  );
}

export function verdictCte(
  db: TDb,
  tenantId: string,
  listed: TStarterContentRemoval[],
  outsideReference: SQL,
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
        isCurrent:
          sql<boolean>`count(*) = ${pairs.length} and not ${outsideReference}`.as(
            'is_current',
          ),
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

export function withoutMembers(copy: SQL, membersByField: SQL): SQL {
  const field = sql`field.name`;
  const kept = sql`coalesce((select jsonb_agg(element.member order by element.position) from jsonb_array_elements(${copy} -> ${field}) with ordinality as element(member, position) where not coalesce((element.member ->> '_key') in (select jsonb_array_elements_text(field.member_keys)), false)), '[]'::jsonb)`;

  return sql`${copy} || coalesce((select jsonb_object_agg(${field}, ${kept}) from jsonb_each(${membersByField}) as field(name, member_keys) where jsonb_typeof(${copy} -> ${field}) = 'array'), '{}'::jsonb)`;
}
