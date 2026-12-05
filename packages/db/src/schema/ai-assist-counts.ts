import { TYPESCRIPT_TYPE } from '@shinefold/config/constants';
import { date, integer, pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core';

import { tenants } from './tenants';

export const aiAssistCounts = pgTable(
  'ai_assist_counts',
  {
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    month: date('month', { mode: TYPESCRIPT_TYPE.STRING }).notNull(),
    count: integer('count').notNull().default(0),
  },
  (row) => [primaryKey({ columns: [row.tenantId, row.month] })],
);

export type TAiAssistCount = typeof aiAssistCounts.$inferSelect;
