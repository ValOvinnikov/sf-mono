import { type SQL, sql } from 'drizzle-orm';

export function sqlJsonb(value: unknown): SQL {
  return sql`${JSON.stringify(value)}::jsonb`;
}
