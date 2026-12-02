'use server';

import { MEDIA_LOG } from '@platform/constants/media';
import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import { deleteBlobBestEffort } from '@platform/server/blob/delete-blob-best-effort';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { env } from '@platform/utils/env/env';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { toMediaFilename } from '@platform/utils/media-blob-path/media-blob-path';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';
import type { TContentAssetRow } from '@shinefold/db/schema/content-assets';
import { z } from 'zod';

import { findOwnedMediaBlob } from './find-owned-media-blob';
import { resolveMediaUploadAllowance } from './media-upload-allowance';
import { storeMediaUpload } from './store-media-upload';

export type TRecordMediaUploadResult =
  | {
      outcome: typeof ACTION_OUTCOME.SUCCESS;
      asset: Pick<TContentAssetRow, 'id' | 'url'>;
    }
  | TUploadFailure;

const recordMediaUploadInputSchema = z.object({
  url: z.string(),
  filename: z.string(),
});

const refused = (
  reason:
    | typeof UPLOAD_REFUSAL.UPLOADS_NOT_CONFIGURED
    | typeof UPLOAD_REFUSAL.UPLOAD_NOT_OURS,
): TUploadFailure => ({ outcome: ACTION_OUTCOME.REFUSED, reason });

export const recordMediaUploadAction = async (
  tenantId: string,
  url: string,
  filename: string,
): Promise<TRecordMediaUploadResult> => {
  const allowance = await resolveMediaUploadAllowance(tenantId);
  const token = env.BLOB_READ_WRITE_TOKEN;
  if (!token) return refused(UPLOAD_REFUSAL.UPLOADS_NOT_CONFIGURED);

  const input = recordMediaUploadInputSchema.safeParse({ url, filename });
  if (!input.success) return refused(UPLOAD_REFUSAL.UPLOAD_NOT_OURS);

  const logContext = { tenantId: allowance.tenantId, url: input.data.url };
  const blob = await findOwnedMediaBlob(
    allowance.tenantId,
    input.data.url,
    token,
  );
  if (!blob) {
    logger.warn(MEDIA_LOG.UPLOAD_REFUSED, {
      ...logContext,
      reason: UPLOAD_REFUSAL.UPLOAD_NOT_OURS,
    });
    return refused(UPLOAD_REFUSAL.UPLOAD_NOT_OURS);
  }
  const deleteUpload = () =>
    deleteBlobBestEffort(blob.url, MEDIA_LOG.UPLOAD_DELETE_FAILED, logContext);

  try {
    const stored = await storeMediaUpload(blob, allowance, token);
    if (!stored.ok) {
      await deleteUpload();
      logger.warn(MEDIA_LOG.UPLOAD_REFUSED, { ...logContext, ...stored.error });
      return stored.error;
    }

    const asset = await queries.contentAssets.recordContentAsset(
      allowance.tenantId,
      {
        ...stored.data,
        originalFilename:
          toMediaFilename(input.data.filename) ||
          toMediaFilename(blob.pathname),
        createdBy: allowance.userId,
      },
    );
    if (asset.url !== blob.url) await deleteUpload();
    logger.info(MEDIA_LOG.UPLOAD_RECORDED, {
      ...logContext,
      assetId: asset.id,
    });

    return {
      outcome: ACTION_OUTCOME.SUCCESS,
      asset: { id: asset.id, url: asset.url },
    };
  } catch (error) {
    logger.error(MEDIA_LOG.UPLOAD_FAILED, {
      ...logContext,
      ...toLoggableError(error),
    });
    await deleteUpload();
    return { outcome: ACTION_OUTCOME.SERVER_ERROR };
  }
};
