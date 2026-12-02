import { MEDIA_SORT, type TMediaSort } from '@shinefold/config/constants';
import { getDb } from '@shinefold/db/client';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import {
  contentAssets,
  type TContentAssetRow,
} from '@shinefold/db/schema/content-assets';
import { toContainsLikePattern } from '@shinefold/db/utils/like-pattern/like-pattern';
import { toPageOffset } from '@shinefold/utils/pagination';
import { and, asc, count, desc, ilike, or, type SQL, sql } from 'drizzle-orm';

export type TContentAssetsPageRequest = {
  search: string;
  sort: TMediaSort;
  page: number;
  pageSize: number;
};

export type TMediaContentAsset = Pick<
  TContentAssetRow,
  | 'id'
  | 'url'
  | 'mediaType'
  | 'sizeBytes'
  | 'width'
  | 'height'
  | 'blurPlaceholder'
  | 'originalFilename'
  | 'focalX'
  | 'focalY'
  | 'altText'
>;

export type TContentAssetsPage = {
  rows: TMediaContentAsset[];
  total: number;
};

const ORDER_BY_SORT = {
  [MEDIA_SORT.NEWEST]: desc(contentAssets.createdAt),
  [MEDIA_SORT.OLDEST]: asc(contentAssets.createdAt),
  [MEDIA_SORT.NAME]: asc(sql`lower(${contentAssets.originalFilename})`),
  [MEDIA_SORT.LARGEST]: desc(contentAssets.sizeBytes),
} satisfies Record<TMediaSort, SQL>;

function matchesSearch(search: string) {
  const trimmedSearch = search.trim();
  if (!trimmedSearch) return undefined;

  const pattern = toContainsLikePattern(trimmedSearch);

  return or(
    ilike(contentAssets.originalFilename, pattern),
    sql`jsonb_typeof(${contentAssets.altText}) = 'object' and exists (select from jsonb_each_text(${contentAssets.altText}) as alt(locale, text) where alt.text ilike ${pattern})`,
  );
}

export async function listContentAssetsPage(
  tenantId: string,
  { search, sort, page, pageSize }: TContentAssetsPageRequest,
): Promise<TContentAssetsPage> {
  const db = getDb();
  const where = and(liveContentAssets(tenantId), matchesSearch(search));

  const [rows, [totalRow]] = await Promise.all([
    db
      .select({
        id: contentAssets.id,
        url: contentAssets.url,
        mediaType: contentAssets.mediaType,
        sizeBytes: contentAssets.sizeBytes,
        width: contentAssets.width,
        height: contentAssets.height,
        blurPlaceholder: contentAssets.blurPlaceholder,
        originalFilename: contentAssets.originalFilename,
        focalX: contentAssets.focalX,
        focalY: contentAssets.focalY,
        altText: contentAssets.altText,
      })
      .from(contentAssets)
      .where(where)
      .orderBy(ORDER_BY_SORT[sort], asc(contentAssets.id))
      .limit(pageSize)
      .offset(toPageOffset(page, pageSize)),
    db.select({ total: count() }).from(contentAssets).where(where),
  ]);

  return { rows, total: totalRow?.total ?? 0 };
}
