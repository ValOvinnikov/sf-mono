import {
  LANGUAGE_FIELD,
  REDIRECT_DESTINATION_FIELD,
} from '@shinefold/config/content-model/fields';
import { getDb } from '@shinefold/db/client';
import { REDIRECT_TYPE } from '@shinefold/db/queries/content-rules/redirects';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { insertSelectRow } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { sqlJsonb } from '@shinefold/db/utils/sql-jsonb/sql-jsonb';
import { and, eq, inArray, type SQL, sql } from 'drizzle-orm';
import { fromEntries } from 'remeda';

import type { TLockedRows } from './locked-rows';
import { type TRedirectWrites, toRedirectDocument } from './redirect-writes';

const createdRedirect = sql.identifier('created_redirect');

const writtenRedirectColumns = {
  id: contentDocuments.id,
  revision: contentDocuments.revision,
  published: contentDocuments.published,
};

function createdRedirects(
  tenantId: string,
  { create }: TRedirectWrites,
  isAllLocked: SQL,
  userId: string,
) {
  const db = getDb();

  return db
    .insert(contentDocuments)
    .select(
      db
        .select(
          insertSelectRow(contentDocuments, {
            tenantId,
            id: sql`${createdRedirect}.document ->> '_id'`,
            type: REDIRECT_TYPE,
            language: sql`${createdRedirect}.document ->> ${LANGUAGE_FIELD}::text`,
            published: sql`${createdRedirect}.document`,
            publishedAt: new Date(),
            updatedBy: userId,
          }),
        )
        .from(
          sql`jsonb_array_elements(${sqlJsonb(create.map(toRedirectDocument))}) as ${createdRedirect}(document)`,
        )
        .where(isAllLocked),
    )
    .returning(writtenRedirectColumns);
}

export function redirectWriteCtes(
  tenantId: string,
  redirects: TRedirectWrites,
  locked: TLockedRows,
  isAllLocked: SQL,
  userId: string,
) {
  const db = getDb();
  const { update, remove } = redirects;
  const writtenAt = new Date();
  const destinations = sqlJsonb(
    fromEntries(update.map(({ id, destination }) => [id, destination])),
  );
  const newDestination = sql`jsonb_build_object(${REDIRECT_DESTINATION_FIELD}::text, ${destinations} -> ${contentDocuments.id})`;
  function lockedAmong(ids: readonly { id: string }[]) {
    return and(
      eq(contentDocuments.tenantId, tenantId),
      inArray(contentDocuments.id, db.select({ id: locked.id }).from(locked)),
      inArray(
        contentDocuments.id,
        ids.map(({ id }) => id),
      ),
      isAllLocked,
    );
  }

  return [
    db
      .$with('created_redirects')
      .as(createdRedirects(tenantId, redirects, isAllLocked, userId)),
    db.$with('updated_redirects').as(
      db
        .update(contentDocuments)
        .set({
          published: sql`${contentDocuments.published} || ${newDestination}`,
          draft: sql`${contentDocuments.draft} || ${newDestination}`,
          revision: sql`${contentDocuments.revision} + 1`,
          publishedAt: writtenAt,
          updatedAt: writtenAt,
          updatedBy: userId,
        })
        .where(lockedAmong(update))
        .returning(writtenRedirectColumns),
    ),
    db
      .$with('deleted_redirects')
      .as(
        db
          .delete(contentDocuments)
          .where(lockedAmong(remove))
          .returning(writtenRedirectColumns),
      ),
  ] as const;
}
