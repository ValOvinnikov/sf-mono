'use server';

import { MEDIA_LOG, MEDIA_PAGE_SIZE } from '@platform/constants/media';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { canOfferUpgrade } from '@platform/server/billing/can-offer-upgrade';
import { parseListSearch } from '@platform/utils/list-search-param/list-search-param';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { countPages } from '@platform/utils/pagination/pagination';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { MEDIA_SORT, MEDIA_USAGE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { z } from 'zod';

import { isMediaLibraryEmpty } from './is-media-library-empty';
import {
  loadMediaStorageState,
  type TMediaStorageState,
} from './load-media-storage-state';
import { type TMediaGridTile, toMediaGridTile } from './media-library-shapes';
import { onWebOrigin } from './media-web-origin';

const listMediaInputSchema = z.object({
  tenantId: tenantIdSchema,
  search: z.string().transform(parseListSearch),
  sort: z.enum(MEDIA_SORT),
  usage: z.enum(MEDIA_USAGE),
  page: z.number().int().min(1),
});

type TListMediaInput = z.input<typeof listMediaInputSchema>;

type TMediaPickerPage = TMediaStorageState & {
  tiles: TMediaGridTile[];
  total: number;
  totalPages: number;
  isLibraryEmpty: boolean;
  canUpgrade: boolean;
};

export type TListMediaResult =
  ({ isLoaded: true } & TMediaPickerPage) | { isLoaded: false };

export const listMediaAction = async (
  input: TListMediaInput,
): Promise<TListMediaResult> => {
  const parsed = listMediaInputSchema.safeParse(input);
  if (!parsed.success) return { isLoaded: false };

  const { search, sort, usage, page } = parsed.data;
  const { tenant, viewer } = await requireContentEditor(parsed.data.tenantId);

  try {
    const [{ rows, total }, storageState] = await Promise.all([
      queries.contentAssets.listContentAssetsPage(tenant.id, {
        search,
        sort,
        usage,
        page,
        pageSize: MEDIA_PAGE_SIZE,
      }),
      loadMediaStorageState(tenant),
    ]);
    const isLibraryEmpty = await isMediaLibraryEmpty({
      tenantId: tenant.id,
      search,
      usage,
      total,
    });

    return {
      isLoaded: true,
      tiles: rows.map((row) => toMediaGridTile(onWebOrigin(row))),
      total,
      totalPages: countPages(total, MEDIA_PAGE_SIZE),
      isLibraryEmpty,
      canUpgrade: canOfferUpgrade(tenant, viewer),
      ...storageState,
    };
  } catch (error) {
    logger.error(MEDIA_LOG.LIST_FAILED, {
      tenantId: tenant.id,
      ...toLoggableError(error),
    });
    return { isLoaded: false };
  }
};
