import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import {
  hasTranslation,
  translationsOf,
} from '@shinefold/db/queries/content-documents/translation-group';
import type { contentDocuments } from '@shinefold/db/schema/content-documents';
import { contentReferences } from '@shinefold/db/schema/content-references';
import { tenants } from '@shinefold/db/schema/tenants';
import { insertSelectRow } from '@shinefold/db/utils/insert-select-columns/insert-select-columns';
import { and, eq, exists, not, sql } from 'drizzle-orm';
import type { WithSubqueryWithSelection } from 'drizzle-orm/pg-core';

type TWrittenTranslationGroup = WithSubqueryWithSelection<
  {
    id: typeof contentDocuments.id;
    published: typeof contentDocuments.published;
  },
  string
>;

export function translationGroupReferenceCtes(
  writtenGroup: TWrittenTranslationGroup,
  tenantId: string,
) {
  const db = getDb();
  const groupTranslations = translationsOf(sql`${writtenGroup.published}`);
  const staleGroupReferences = db.$with('stale_group_references').as(
    db
      .delete(contentReferences)
      .where(
        and(
          eq(contentReferences.tenantId, tenantId),
          eq(contentReferences.copy, CONTENT_COPY.PUBLISHED),
          exists(
            db
              .select({ id: writtenGroup.id })
              .from(writtenGroup)
              .where(
                and(
                  eq(writtenGroup.id, contentReferences.fromId),
                  not(
                    hasTranslation(groupTranslations, contentReferences.toId),
                  ),
                ),
              ),
          ),
        ),
      )
      .returning({ toId: contentReferences.toId }),
  );
  const groupReferences = db.$with('group_references').as(
    db
      .insert(contentReferences)
      .select(
        db
          .select(
            insertSelectRow(contentReferences, {
              tenantId,
              fromId: sql`${writtenGroup.id}`,
              toId: sql`jsonb_array_elements(${groupTranslations}) -> 'value' ->> '_ref'`,
              copy: CONTENT_COPY.PUBLISHED,
            }),
          )
          .from(writtenGroup),
      )
      .onConflictDoNothing()
      .returning({ toId: contentReferences.toId }),
  );
  const raisedVersion = db.$with('raised_content_version').as(
    db
      .update(tenants)
      .set({ contentVersion: sql`${tenants.contentVersion} + 1` })
      .where(
        and(
          eq(tenants.id, tenantId),
          exists(db.select({ id: writtenGroup.id }).from(writtenGroup)),
        ),
      )
      .returning({ id: tenants.id }),
  );

  return [staleGroupReferences, groupReferences, raisedVersion] as const;
}
