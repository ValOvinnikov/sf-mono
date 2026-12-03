import 'server-only';

import { MEDIA_PAGE_SIZE } from '@platform/constants/media';
import {
  toMediaImageDetails,
  toMediaTile,
  type TMediaImageDetails,
  type TMediaTile,
  type TMediaUploadLimits,
} from '@platform/server/content/media/media-library-shapes';
import { resolveMediaUploadAllowance } from '@platform/server/content/media/resolve-media-upload-allowance';
import { resolveTotalPages } from '@platform/server/pagination/resolve-total-pages';
import { env } from '@platform/utils/env/env';
import {
  mediaListHref,
  type TMediaListQuery,
} from '@platform/utils/media-list-query/media-list-query';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

export type TMediaLibrary = {
  tiles: TMediaTile[];
  total: number;
  totalPages: number;
  openImage: TMaybeUndefined<TMediaImageDetails>;
  uploadLimits: TMaybeUndefined<TMediaUploadLimits>;
};

type TLoadMediaLibraryInput = {
  tenant: TPlatformTenant;
  listQuery: TMediaListQuery;
  basePath: string;
};

// Starter placeholders are stored as paths only the web app serves.
const onWebOrigin = <TAsset extends { url: string }>(asset: TAsset): TAsset => {
  const { WEB_APP_URL: webAppUrl } = env;

  return webAppUrl
    ? { ...asset, url: new URL(asset.url, webAppUrl).toString() }
    : asset;
};

const loadUploadLimits = async (
  tenant: TPlatformTenant,
): Promise<TMaybeUndefined<TMediaUploadLimits>> => {
  if (tenant.isArchived) return undefined;

  const { tenantId, uploadLimitBytes, remainingBytes } =
    await resolveMediaUploadAllowance(tenant.id);

  return { tenantId, uploadLimitBytes, remainingBytes };
};

export const loadMediaLibrary = async ({
  tenant,
  listQuery,
  basePath,
}: TLoadMediaLibraryInput): Promise<TMediaLibrary> => {
  const { search, sort, page, image } = listQuery;
  const [{ rows, total }, openAsset, uploadLimits] = await Promise.all([
    queries.contentAssets.listContentAssetsPage(tenant.id, {
      search,
      sort,
      page,
      pageSize: MEDIA_PAGE_SIZE,
    }),
    image ? queries.contentAssets.getContentAsset(tenant.id, image) : undefined,
    loadUploadLimits(tenant),
  ]);
  const totalPages = resolveTotalPages({
    page,
    total,
    pageSize: MEDIA_PAGE_SIZE,
    pageHref: (target) =>
      mediaListHref(basePath, { ...listQuery, page: target }),
  });

  return {
    tiles: rows.map((row) => toMediaTile(onWebOrigin(row))),
    total,
    totalPages,
    openImage: openAsset && toMediaImageDetails(onWebOrigin(openAsset)),
    uploadLimits,
  };
};
