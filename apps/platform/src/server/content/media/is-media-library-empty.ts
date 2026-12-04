import 'server-only';

import type { TMediaListQuery } from '@platform/utils/media-list-query/media-list-query';
import { MEDIA_SORT, MEDIA_USAGE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

type TIsMediaLibraryEmptyInput = Pick<TMediaListQuery, 'search' | 'usage'> & {
  tenantId: string;
  total: number;
};

export const isMediaLibraryEmpty = async ({
  tenantId,
  search,
  usage,
  total,
}: TIsMediaLibraryEmptyInput): Promise<boolean> => {
  if (total > 0) return false;
  if (!search && usage === MEDIA_USAGE.ALL) return true;

  const { total: libraryTotal } =
    await queries.contentAssets.listContentAssetsPage(tenantId, {
      search: '',
      sort: MEDIA_SORT.NEWEST,
      usage: MEDIA_USAGE.ALL,
      page: 1,
      pageSize: 1,
    });

  return libraryTotal === 0;
};
