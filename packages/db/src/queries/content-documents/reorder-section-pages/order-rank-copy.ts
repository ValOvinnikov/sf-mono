import { type SQL, sql } from 'drizzle-orm';
import type { PgColumn } from 'drizzle-orm/pg-core';

export function orderRankDiffers(copy: PgColumn, orderRank: SQL.Aliased): SQL {
  return sql`(${copy} is not null and ${copy}->>'orderRank' is distinct from ${orderRank})`;
}

export function withOrderRank(copy: PgColumn, orderRank: SQL.Aliased): SQL {
  return sql`case when ${orderRankDiffers(copy, orderRank)} then jsonb_set(${copy}, '{orderRank}', to_jsonb(${orderRank})) else ${copy} end`;
}
