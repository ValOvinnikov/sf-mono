import {
  MEDIA_SORT,
  MEDIA_USAGE,
  type TMediaSort,
  type TMediaUsage,
} from '@shinefold/config/constants';
import { getDb } from '@shinefold/db/client';
import { liveDocumentsUsingAsset } from '@shinefold/db/queries/content-assets/content-asset-trash';
import { liveContentAssets } from '@shinefold/db/queries/content-assets/live-content-assets';
import { MEDIA_CONTENT_ASSET_COLUMNS } from '@shinefold/db/queries/content-assets/media-content-asset-columns';
import {
  contentAssets,
  type TContentAssetRow,
} from '@shinefold/db/schema/content-assets';
import { toContainsLikePattern } from '@shinefold/db/utils/like-pattern/like-pattern';
import { toPageOffset } from '@shinefold/utils/pagination';
import {
  and,
  asc,
  count,
  desc,
  exists,
  ilike,
  notExists,
  or,
  type SQL,
  sql,
} from 'drizzle-orm';

export type TContentAssetsPageRequest = {
  search: string;
  sort: TMediaSort;
  usage?: TMediaUsage;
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
  | 'altSuggestedLocales'
>;

export type TMediaContentAssetWithUsage = TMediaContentAsset & {
  isUsed: boolean;
};

export type TContentAssetsPage = {
  rows: TMediaContentAssetWithUsage[];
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

function matchesUsage(tenantId: string, usage: TMediaUsage) {
  const usingDocuments = liveDocumentsUsingAsset(tenantId, contentAssets.id);

  if (usage === MEDIA_USAGE.USED) return exists(usingDocuments);
  if (usage === MEDIA_USAGE.UNUSED) return notExists(usingDocuments);

  return undefined;
}

export async function listContentAssetsPage(
  tenantId: string,
  {
    search,
    sort,
    usage = MEDIA_USAGE.ALL,
    page,
    pageSize,
  }: TContentAssetsPageRequest,
): Promise<TContentAssetsPage> {
  const db = getDb();
  const where = and(
    liveContentAssets(tenantId),
    matchesSearch(search),
    matchesUsage(tenantId, usage),
  );

  const [rows, [totalRow]] = await Promise.all([
    db
      .select({
        ...MEDIA_CONTENT_ASSET_COLUMNS,
        isUsed: exists(
          liveDocumentsUsingAsset(tenantId, contentAssets.id),
        ).mapWith(Boolean),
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
