import { type TContentCopy } from '@shinefold/db/constants';
import {
  foreignKey,
  index,
  pgTable,
  primaryKey,
  text,
  uuid,
} from 'drizzle-orm/pg-core';

import { contentDocuments } from './content-documents';

export const contentReferences = pgTable(
  'content_references',
  {
    tenantId: uuid('tenant_id').notNull(),
    fromId: text('from_id').notNull(),
    toId: text('to_id').notNull(),
    copy: text('copy').$type<TContentCopy>().notNull(),
  },
  (reference) => [
    primaryKey({
      columns: [
        reference.tenantId,
        reference.fromId,
        reference.toId,
        reference.copy,
      ],
    }),
    foreignKey({
      columns: [reference.tenantId, reference.fromId],
      foreignColumns: [contentDocuments.tenantId, contentDocuments.id],
    }).onDelete('cascade'),
    index('content_references_tenant_to_idx').on(
      reference.tenantId,
      reference.toId,
    ),
  ],
);

export type TContentReferenceRow = typeof contentReferences.$inferSelect;
