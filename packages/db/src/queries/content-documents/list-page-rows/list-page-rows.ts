import { POST_PAGE_TYPE, TRANSLATED_PAGES } from '@shinefold/config/constants';
import {
  LANDING_PARENT_FIELD,
  ORDER_RANK_FIELD,
  SECTION_NAVIGATION_FIELD,
  SLUG_FIELD,
  TAG_FIELD,
  TEMPLATE_FIELD,
  TITLE_FIELD,
  TOPIC_FIELD,
} from '@shinefold/config/content-model/fields';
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
import { and, asc, inArray, type SQL, sql } from 'drizzle-orm';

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

const REFERENCE_ID_KEY = '_ref';
const SLUG_VALUE_KEY = 'current';

function referenceIdAt(field: string): SQL<TMaybeNull<string>> {
  return currentCopyTextAt(field, REFERENCE_ID_KEY);
}

export async function listPageRows(tenantId: string): Promise<TPageListRow[]> {
  const rows = await getDb()
    .select({
      ...contentDocumentRowColumns(tenantId, currentCopyJsonAt(TITLE_FIELD)),
      revision: contentDocuments.revision,
      parentId: referenceIdAt(LANDING_PARENT_FIELD),
      slug: currentCopyTextAt(SLUG_FIELD, SLUG_VALUE_KEY),
      orderRank: currentCopyTextAt(ORDER_RANK_FIELD),
      templateId: referenceIdAt(TEMPLATE_FIELD),
      taxonomyId: sql<
        TMaybeNull<string>
      >`coalesce(${referenceIdAt(TOPIC_FIELD)}, ${referenceIdAt(TAG_FIELD)})`,
      hasSectionNavigation:
        sql`coalesce((${currentCopyTextAt(SECTION_NAVIGATION_FIELD)})::boolean, false)`.mapWith(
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
