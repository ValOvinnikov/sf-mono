'use server';

import {
  MEDIA_ALT_TEXT_MAX_LENGTH,
  MEDIA_ASSET_REFUSAL,
  MEDIA_LOG,
  type TMediaAssetRefusal,
} from '@platform/constants/media';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME, type TActionResult } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { TPartialByLocale } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { pickBy } from 'remeda';
import { z } from 'zod';

import { mediaAssetIdSchema } from './media-asset-id-schema';

export type TUpdateAssetAltTextResult = TActionResult<
  typeof ACTION_OUTCOME.REFUSED | typeof ACTION_OUTCOME.SERVER_ERROR,
  never,
  never,
  TMediaAssetRefusal
>;

const altTextInputSchema = z.object({
  assetId: mediaAssetIdSchema,
  altText: z.partialRecord(
    z.enum(LOCALE_ISO_CODES),
    z.string().trim().max(MEDIA_ALT_TEXT_MAX_LENGTH),
  ),
});

export const updateAssetAltTextAction = async (
  tenantId: string,
  assetId: string,
  altText: TPartialByLocale<string>,
): Promise<TUpdateAssetAltTextResult> => {
  const refuse = (reason: TMediaAssetRefusal) => {
    logger.warn(MEDIA_LOG.ALT_TEXT_REFUSED, { tenantId, assetId, reason });
    return refusedOutcome(reason);
  };

  const editor = await findContentEditor(tenantId);
  if (!editor) return refuse(MEDIA_ASSET_REFUSAL.NOT_ALLOWED);

  const { tenant } = editor;
  const parsed = altTextInputSchema.safeParse({ assetId, altText });
  if (!parsed.success) return refuse(MEDIA_ASSET_REFUSAL.NOT_FOUND);

  if (tenant.isArchived) return refuse(MEDIA_ASSET_REFUSAL.ARCHIVED);

  try {
    const isUpdated = await queries.contentAssets.updateContentAssetAltText(
      tenant.id,
      parsed.data.assetId,
      pickBy(parsed.data.altText, Boolean),
    );
    if (!isUpdated) return refuse(MEDIA_ASSET_REFUSAL.NOT_FOUND);
  } catch (error) {
    logger.error(MEDIA_LOG.ALT_TEXT_FAILED, {
      tenantId: tenant.id,
      assetId,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }

  return toOutcome(ACTION_OUTCOME.SUCCESS);
};
