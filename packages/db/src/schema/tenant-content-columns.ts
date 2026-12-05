import { CONTENT_SOURCE, type TContentSource } from '@shinefold/db/constants';
import { integer, text } from 'drizzle-orm/pg-core';

export const tenantContentColumns = {
  contentSource: text('content_source')
    .$type<TContentSource>()
    .notNull()
    .default(CONTENT_SOURCE.POSTGRES),
  contentVersion: integer('content_version').notNull().default(0),
};
