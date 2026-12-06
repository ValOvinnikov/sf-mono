import type { TPartialByLocale } from '@shinefold/config/types';
import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';

import { users } from './auth';
import { timestampColumns } from './columns';
import { tenants } from './tenants';

export const contentAssets = pgTable(
  'content_assets',
  {
    tenantId: uuid('tenant_id')
      .notNull()
      .references(() => tenants.id, { onDelete: 'cascade' }),
    id: text('id').notNull(),
    url: text('url').notNull(),
    mediaType: text('media_type').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    width: integer('width'),
    height: integer('height'),
    blurPlaceholder: text('blur_placeholder'),
    originalFilename: text('original_filename').notNull(),
    altText: jsonb('alt_text').$type<TPartialByLocale<string>>(),
    altSuggestedLocales: jsonb('alt_suggested_locales').$type<
      TPartialByLocale<true>
    >(),
    focalX: real('focal_x'),
    focalY: real('focal_y'),
    ...timestampColumns,
    createdBy: text('created_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    deletedAt: timestamp('deleted_at', { mode: 'date' }),
    deletedBy: text('deleted_by').references(() => users.id, {
      onDelete: 'set null',
    }),
  },
  (asset) => [
    primaryKey({ columns: [asset.tenantId, asset.id] }),
    unique('content_assets_tenant_url_unique').on(asset.tenantId, asset.url),
    index('content_assets_tenant_deleted_idx').on(
      asset.tenantId,
      asset.deletedAt,
    ),
    check(
      'content_assets_focal_point_in_image',
      sql`(${asset.focalX} is null) = (${asset.focalY} is null) and ${asset.focalX} between 0 and 1 and ${asset.focalY} between 0 and 1`,
    ),
  ],
);

export type TContentAssetRow = typeof contentAssets.$inferSelect;

export type TNewContentAsset = Omit<
  typeof contentAssets.$inferInsert,
  'tenantId' | 'createdAt'
>;
