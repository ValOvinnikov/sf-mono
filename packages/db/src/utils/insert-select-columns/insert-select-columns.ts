import { isUndefined } from '@shinefold/utils/primitives';
import { getTableColumns, is, SQL, sql } from 'drizzle-orm';
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core';
import { mapValues } from 'remeda';

type TColumns<TTable extends PgTable> = TTable['_']['columns'];

type TInsertSelectValues<TTable extends PgTable> = {
  [TKey in keyof TColumns<TTable>]?:
    TColumns<TTable>[TKey]['_']['data'] | null | SQL;
};

export function columnDefault(column: PgColumn): SQL.Aliased {
  if (!is(column.default, SQL)) {
    throw new Error(`columnDefault: "${column.name}" has no SQL default.`);
  }

  return sql`${column.default}`.as(column.name);
}

export function castTo(column: PgColumn, value: SQL): SQL.Aliased {
  return sql`${value}::${sql.raw(column.getSQLType())}`.as(column.name);
}

function columnValue(column: PgColumn, value: unknown): SQL.Aliased {
  if (is(value, SQL)) return castTo(column, value);
  if (!isUndefined(value))
    return castTo(column, sql`${sql.param(value, column)}`);
  if (is(column.default, SQL)) return columnDefault(column);

  return castTo(column, sql`${sql.param(column.default ?? null, column)}`);
}

// An insert's select lists every column in table order, so a column left out takes its default here.
export function insertSelectRow<TTable extends PgTable>(
  table: TTable,
  values: TInsertSelectValues<TTable>,
) {
  return mapValues(getTableColumns(table), (column, key) =>
    columnValue(column, values[key]),
  );
}
