import 'server-only';

import { MEDIA_PAGE_SIZE } from '@platform/constants/media';
import {
  toMediaGridTile,
  toMediaImageDetails,
  type TMediaGridTile,
  type TMediaImageDetails,
} from '@platform/server/content/media/media-library-shapes';
import { resolveTotalPages } from '@platform/server/pagination/resolve-total-pages';
import {
  mediaListHref,
  type TMediaListQuery,
} from '@platform/utils/media-list-query/media-list-query';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

import { isMediaLibraryEmpty } from './is-media-library-empty';
import {
  loadMediaStorageState,
  type TMediaStorageState,
} from './load-media-storage-state';
import { onWebOrigin } from './media-web-origin';

export type TMediaLibrary = {
  tiles: TMediaGridTile[];
  total: number;
  totalPages: number;
  isLibraryEmpty: boolean;
  openImage: TMaybeUndefined<TMediaImageDetails>;
} & TMediaStorageState;

type TLoadMediaLibraryInput = {
  tenant: TPlatformTenant;
  listQuery: TMediaListQuery;
  basePath: string;
};

export const loadMediaLibrary = async ({
  tenant,
  listQuery,
  basePath,
}: TLoadMediaLibraryInput): Promise<TMediaLibrary> => {
  const { search, sort, usage, page, image } = listQuery;
  const [{ rows, total }, openAsset, storageState] = await Promise.all([
    queries.contentAssets.listContentAssetsPage(tenant.id, {
      search,
      sort,
      usage,
      page,
      pageSize: MEDIA_PAGE_SIZE,
    }),
    image ? queries.contentAssets.getContentAsset(tenant.id, image) : undefined,
    loadMediaStorageState(tenant),
  ]);
  const isLibraryEmpty = await isMediaLibraryEmpty({
    tenantId: tenant.id,
    search,
    usage,
    total,
  });
  const totalPages = resolveTotalPages({
    page,
    total,
    pageSize: MEDIA_PAGE_SIZE,
    pageHref: (target) =>
      mediaListHref(basePath, { ...listQuery, page: target }),
  });

  return {
    tiles: rows.map((row) => toMediaGridTile(onWebOrigin(row))),
    total,
    totalPages,
    isLibraryEmpty,
    openImage: openAsset && toMediaImageDetails(onWebOrigin(openAsset)),
    ...storageState,
  };
};
