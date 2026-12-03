'use server';

import { MEDIA_LOG } from '@platform/constants/media';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { queries } from '@shinefold/db';
import { CONTENT_ASSET_ID_PREFIX } from '@shinefold/db/queries/content-assets/content-asset-id';
import { unique } from 'remeda';
import { z } from 'zod';

import { toMediaTile, type TMediaTile } from './media-library-shapes';
import { onWebOrigin } from './media-web-origin';

const MAX_REFERENCE_IDS = 500;

const getFieldImagesInputSchema = z.object({
  tenantId: tenantIdSchema,
  referenceIds: z.array(z.string().min(1)).max(MAX_REFERENCE_IDS),
});

type TGetFieldImagesInput = z.input<typeof getFieldImagesInputSchema>;

export type TFieldImagesResult =
  | { isLoaded: true; askedIds: string[]; images: TMediaTile[] }
  | { isLoaded: false };

export const getFieldImagesAction = async (
  input: TGetFieldImagesInput,
): Promise<TFieldImagesResult> => {
  const parsed = getFieldImagesInputSchema.safeParse(input);
  if (!parsed.success) return { isLoaded: false };

  const { tenant } = await requireContentEditor(parsed.data.tenantId);
  const assetIds = unique(parsed.data.referenceIds).filter((id) =>
    id.startsWith(CONTENT_ASSET_ID_PREFIX),
  );

  try {
    const rows = await queries.contentAssets.listContentAssetsByIds(
      tenant.id,
      assetIds,
    );

    return {
      isLoaded: true,
      askedIds: assetIds,
      images: rows.map((row) => toMediaTile(onWebOrigin(row))),
    };
  } catch (error) {
    logger.error(MEDIA_LOG.FIELD_IMAGES_FAILED, {
      tenantId: tenant.id,
      ...toLoggableError(error),
    });
    return { isLoaded: false };
  }
};
