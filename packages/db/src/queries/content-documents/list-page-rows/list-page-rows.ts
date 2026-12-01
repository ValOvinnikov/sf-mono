import { POST_PAGE_TYPE, TRANSLATED_PAGES } from '@shinefold/config/constants';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { getDb } from '@shinefold/db/client';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { liveDocumentsWithCopy } from '@shinefold/db/queries/content-documents/content-document-copy';
import {
  contentDocumentRowColumns,
  currentCopyJsonAt,
  currentCopyTextAt,
  type TContentDocumentListRow,
  toContentDocumentListRow,
} from '@shinefold/db/queries/content-documents/content-document-rows';
import { contentDocuments } from '@shinefold/db/schema/content-documents';
import { and, asc, inArray, sql } from 'drizzle-orm';

export type TPageListRow = TContentDocumentListRow & {
  revision: number;
  parentId: TMaybeUndefined<string>;
  slug: TMaybeUndefined<string>;
  orderRank: TMaybeUndefined<string>;
  templateId: TMaybeUndefined<string>;
  taxonomyId: TMaybeUndefined<string>;
  hasSectionNavigation: boolean;
};

const LISTED_PAGE_TYPES = TRANSLATED_PAGES.filter(
  ({ type }) => type !== POST_PAGE_TYPE,
).map(({ type }) => type);

const PAGE_TITLE_PATH = 'title';

export async function listPageRows(tenantId: string): Promise<TPageListRow[]> {
  const rows = await getDb()
    .select({
      ...contentDocumentRowColumns(
        tenantId,
        currentCopyJsonAt(PAGE_TITLE_PATH),
      ),
      revision: contentDocuments.revision,
      parentId: currentCopyTextAt('parent._ref'),
      slug: currentCopyTextAt('slug.current'),
      orderRank: currentCopyTextAt('orderRank'),
      templateId: currentCopyTextAt('template._ref'),
      taxonomyId: sql<
        TMaybeNull<string>
      >`coalesce(${currentCopyTextAt('topic._ref')}, ${currentCopyTextAt('tag._ref')})`,
      hasSectionNavigation:
        sql`coalesce((${currentCopyTextAt('sectionNavigation')})::boolean, false)`.mapWith(
          Boolean,
        ),
    })
    .from(contentDocuments)
    .where(
      and(
        liveDocumentsWithCopy(tenantId, CONTENT_COPY.DRAFT),
        inArray(contentDocuments.type, LISTED_PAGE_TYPES),
      ),
    )
    .orderBy(asc(contentDocuments.id));

  return rows.map(
    ({ parentId, slug, orderRank, templateId, taxonomyId, ...row }) => ({
      ...toContentDocumentListRow(row),
      parentId: parentId ?? undefined,
      slug: slug ?? undefined,
      orderRank: orderRank ?? undefined,
      templateId: templateId ?? undefined,
      taxonomyId: taxonomyId ?? undefined,
    }),
  );
}
