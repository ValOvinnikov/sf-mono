import { ORDER_RANK_FIELD } from '@shinefold/config/content-model/fields';
import { type SQL, sql } from 'drizzle-orm';
import type { PgColumn } from 'drizzle-orm/pg-core';

export function orderRankDiffers(copy: PgColumn, orderRank: SQL.Aliased): SQL {
  return sql`(${copy} is not null and ${copy}->>${ORDER_RANK_FIELD}::text is distinct from ${orderRank})`;
}

export function withOrderRank(
  copy: PgColumn,
  orderRank: SQL.Aliased,
  shouldRank: SQL,
): SQL {
  return sql`case when ${shouldRank} then jsonb_set(${copy}, array[${ORDER_RANK_FIELD}::text], to_jsonb(${orderRank})) else ${copy} end`;
}
