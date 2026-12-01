import type { TContentDocument } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

import { users } from './auth';
import { timestampColumns } from './columns';
import { tenants } from './tenants';

export const contentDocuments = pgTable(
  'content_documents',
  {
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    id: text('id').notNull(),
    type: text('type').notNull(),
    language: text('language'),
    draft: jsonb(CONTENT_COPY.DRAFT.toLowerCase()).$type<TContentDocument>(),
    published: jsonb(
      CONTENT_COPY.PUBLISHED.toLowerCase(),
    ).$type<TContentDocument>(),
    revision: integer('revision').notNull().default(1),
    ...timestampColumns,
    updatedBy: text('updated_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    publishedAt: timestamp('published_at', { mode: 'date' }),
    deletedAt: timestamp('deleted_at', { mode: 'date' }),
    deletedBy: text('deleted_by').references(() => users.id, {
      onDelete: 'set null',
    }),
  },
  (document) => [
    primaryKey({ columns: [document.tenantId, document.id] }),
    index('content_documents_tenant_type_idx').on(
      document.tenantId,
      document.type,
    ),
    check(
      'content_documents_has_copy',
      sql`${document.draft} is not null or ${document.published} is not null`,
    ),
  ],
);

export type TContentDocumentRow = typeof contentDocuments.$inferSelect;
