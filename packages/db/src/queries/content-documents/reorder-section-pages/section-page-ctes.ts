import type { TMaybeNull } from '@shinefold/config';
import {
  LANDING_PARENT_FIELD,
  LANGUAGE_FIELD,
} from '@shinefold/config/content-model/fields';
import type { TDb } from '@shinefold/db/client';
import { currentCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import { REFERENCE_ID_KEY } from '@shinefold/db/queries/content-documents/content-document-rows';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, eq, isNull, type SQL, sql } from 'drizzle-orm';
import type { PgColumn } from 'drizzle-orm/pg-core';

import { sectionPageOrderRank } from './section-page-order-rank';

const SECTION_PAGE_TYPE = 'page_landing';

export function isInSection(
  copy: PgColumn | SQL,
  parentId: TMaybeNull<string>,
  language: string,
): SQL {
  return sql`(${copy}->>${LANGUAGE_FIELD}::text = ${language} and ${copy}->${LANDING_PARENT_FIELD}::text->>${REFERENCE_ID_KEY}::text is not distinct from ${parentId}::text)`;
}

export function wantedOrderCte(db: TDb, pageIds: string[]) {
  const orderedRows = sql.join(
    pageIds.map(
      (id, position) =>
        sql`(${id}::text, ${sectionPageOrderRank(position)}::text)`,
    ),
    sql`, `,
  );

  return db.$with('wanted').as(
    db
      .select({
        pageId: sql<string>`ordered.page_id`.as('page_id'),
        orderRank: sql<string>`ordered.order_rank`.as('order_rank'),
      })
      .from(sql`(values ${orderedRows}) as ordered(page_id, order_rank)`),
  );
}

export function sectionPageSiblingsCte(
  db: TDb,
  tenantId: string,
  parentId: TMaybeNull<string>,
  language: string,
) {
  return db.$with('siblings').as(
    db
      .select({
        id: contentDocuments.id,
        published: contentDocuments.published,
      })
      .from(contentDocuments)
      .where(
        and(
          eq(contentDocuments.tenantId, tenantId),
          eq(contentDocuments.type, SECTION_PAGE_TYPE),
          isNull(contentDocuments.deletedAt),
          isInSection(currentCopy(), parentId, language),
        ),
      ),
  );
}
