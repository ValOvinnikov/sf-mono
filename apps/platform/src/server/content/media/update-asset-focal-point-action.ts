'use server';

import {
  MEDIA_ASSET_REFUSAL,
  MEDIA_LOG,
  type TMediaAssetRefusal,
} from '@platform/constants/media';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME, type TActionResult } from '@shinefold/config';
import { queries } from '@shinefold/db';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { after } from 'next/server';
import { z } from 'zod';

import { mediaAssetIdSchema } from './media-asset-id-schema';
import { revalidateAssetUsers } from './revalidate-asset-users';

export type TUpdateAssetFocalPointResult = TActionResult<
  typeof ACTION_OUTCOME.REFUSED | typeof ACTION_OUTCOME.SERVER_ERROR,
  never,
  never,
  TMediaAssetRefusal
>;

const fractionSchema = z.number().min(0).max(1);

const focalPointInputSchema = z.object({
  assetId: mediaAssetIdSchema,
  focalPoint: z.object({ x: fractionSchema, y: fractionSchema }),
});

export const updateAssetFocalPointAction = async (
  tenantId: string,
  assetId: string,
  focalPoint: TFocalPoint,
): Promise<TUpdateAssetFocalPointResult> => {
  const refuse = (reason: TMediaAssetRefusal) => {
    logger.warn(MEDIA_LOG.FOCAL_POINT_REFUSED, { tenantId, assetId, reason });
    return refusedOutcome(reason);
  };

  const editor = await findContentEditor(tenantId);
  if (!editor) return refuse(MEDIA_ASSET_REFUSAL.NOT_ALLOWED);

  const { tenant } = editor;
  const parsed = focalPointInputSchema.safeParse({ assetId, focalPoint });
  if (!parsed.success) return refuse(MEDIA_ASSET_REFUSAL.NOT_FOUND);

  if (tenant.isArchived) return refuse(MEDIA_ASSET_REFUSAL.ARCHIVED);

  try {
    const isUpdated = await queries.contentAssets.updateContentAssetFocalPoint(
      tenant.id,
      parsed.data.assetId,
      parsed.data.focalPoint,
    );
    if (!isUpdated) return refuse(MEDIA_ASSET_REFUSAL.NOT_FOUND);
  } catch (error) {
    logger.error(MEDIA_LOG.FOCAL_POINT_FAILED, {
      tenantId: tenant.id,
      assetId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }

  after(() => revalidateAssetUsers(tenant.id, parsed.data.assetId));

  return toOutcome(ACTION_OUTCOME.SUCCESS);
};
