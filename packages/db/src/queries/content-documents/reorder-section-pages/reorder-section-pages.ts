import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { tenants } from '@shinefold/db/schema/tenants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { and, eq, isNull, or, sql } from 'drizzle-orm';

import { orderRankDiffers, withOrderRank } from './order-rank-copy';
import {
  isInSection,
  sectionPageSiblingsCte,
  wantedOrderCte,
} from './section-page-ctes';

export type TReorderSectionPagesInput = {
  tenantId: string;
  parentId: TMaybeNull<string>;
  language: string;
  pageIds: string[];
};

export type TReorderedPublishedPage = {
  before: TContentDocument;
  after: TContentDocument;
};

export async function reorderSectionPages({
  tenantId,
  parentId,
  language,
  pageIds,
}: TReorderSectionPagesInput): Promise<
  TMaybeUndefined<TReorderedPublishedPage[]>
> {
  if (!hasArrayGotItems(pageIds)) return undefined;

  const db = getDb();
  const wanted = wantedOrderCte(db, pageIds);
  const siblings = sectionPageSiblingsCte(db, tenantId, parentId, language);

  const verdict = db.$with('verdict').as(
    db
      .select({
        isExact:
          sql<boolean>`array_agg(${wanted.pageId} order by ${wanted.pageId}) is not distinct from (select array_agg(${siblings.id} order by ${siblings.id}) from ${siblings})`.as(
            'is_exact',
          ),
      })
      .from(wanted),
  );

  const draftRankDiffers = orderRankDiffers(
    contentDocuments.draft,
    wanted.orderRank,
  );
  const publishedRankDiffers = sql`(${orderRankDiffers(contentDocuments.published, wanted.orderRank)} and ${isInSection(contentDocuments.published, parentId, language)})`;

  const updated = db.$with('updated').as(
    db
      .update(contentDocuments)
      .set({
        draft: withOrderRank(
          contentDocuments.draft,
          wanted.orderRank,
          draftRankDiffers,
        ),
        published: withOrderRank(
          contentDocuments.published,
          wanted.orderRank,
          publishedRankDiffers,
        ),
        revision: sql`${contentDocuments.revision} + 1`,
        updatedAt: sql`now()`,
      })
      .from(wanted)
      .where(
        and(
          eq(contentDocuments.tenantId, tenantId),
          eq(contentDocuments.id, wanted.pageId),
          isNull(contentDocuments.deletedAt),
          sql`(select ${verdict.isExact} from ${verdict})`,
          or(draftRankDiffers, publishedRankDiffers),
        ),
      )
      .returning({
        id: contentDocuments.id,
        published: contentDocuments.published,
      }),
  );

  const changedPublished = sql`${updated.published} is distinct from ${siblings.published}`;

  const versioned = db.$with('versioned').as(
    db
      .update(tenants)
      .set({ contentVersion: sql`${tenants.contentVersion} + 1` })
      .where(
        and(
          eq(tenants.id, tenantId),
          sql`exists (select 1 from ${updated} join ${siblings} on ${updated.id} = ${siblings.id} where ${changedPublished})`,
        ),
      )
      .returning({ contentVersion: tenants.contentVersion }),
  );

  const rows = await db
    .with(wanted, siblings, verdict, updated, versioned)
    .select({
      isExact: verdict.isExact,
      before: siblings.published,
      after: updated.published,
    })
    .from(verdict)
    .leftJoin(updated, sql`${verdict.isExact}`)
    .leftJoin(siblings, and(eq(siblings.id, updated.id), changedPublished));

  if (!rows.some(({ isExact }) => isExact)) return undefined;

  return rows.flatMap(({ before, after }) =>
    before && after ? [{ before, after }] : [],
  );
}
