'use server';

import { MEDIA_LOG } from '@platform/constants/media';
import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { env } from '@platform/utils/env/env';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { toMediaFilename } from '@platform/utils/media-blob-path/media-blob-path';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

import { findOwnedMediaBlob } from './find-owned-media-blob';
import { mediaAssetIdSchema } from './media-asset-id-schema';
import { resolveMediaUploadAllowance } from './resolve-media-upload-allowance';
import {
  retireReplacedMediaFile,
  saveMediaUpload,
  type TSavedMediaUpload,
} from './save-media-upload';
import { storeMediaUpload } from './store-media-upload';
import { trackStoredUploadFiles } from './stored-upload-files';

export type TRecordMediaUploadResult =
  | {
      outcome: typeof ACTION_OUTCOME.SUCCESS;
      asset: TSavedMediaUpload['asset'];
    }
  | TUploadFailure;

const recordMediaUploadInputSchema = z.object({
  url: z.string(),
  filename: z.string(),
  replacedAssetId: mediaAssetIdSchema.optional(),
});

export const recordMediaUploadAction = async (
  tenantId: string,
  url: string,
  filename: string,
  replacedAssetId?: string,
): Promise<TRecordMediaUploadResult> => {
  const input = recordMediaUploadInputSchema.safeParse({
    url,
    filename,
    replacedAssetId,
  });
  if (!input.success) return refusedOutcome(UPLOAD_REFUSAL.UPLOAD_NOT_OURS);

  const allowance = await resolveMediaUploadAllowance(
    tenantId,
    input.data.replacedAssetId,
  );
  const token = env.BLOB_READ_WRITE_TOKEN;
  if (!token) return refusedOutcome(UPLOAD_REFUSAL.UPLOADS_NOT_CONFIGURED);

  const logContext = {
    tenantId: allowance.tenantId,
    url: input.data.url,
    replacedAssetId: input.data.replacedAssetId,
  };
  const blob = await findOwnedMediaBlob(
    allowance.tenantId,
    input.data.url,
    token,
  );
  const notOursFailure = refusedOutcome(UPLOAD_REFUSAL.UPLOAD_NOT_OURS);
  if (!blob || (input.data.replacedAssetId && !allowance.replacedAsset)) {
    logger.warn(MEDIA_LOG.UPLOAD_REFUSED, { ...logContext, ...notOursFailure });
    return notOursFailure;
  }
  const storedFiles = trackStoredUploadFiles(logContext);
  const refuse = async (failure: TUploadFailure, keptUrl?: string) => {
    await storedFiles.deleteAll(keptUrl);
    logger.warn(MEDIA_LOG.UPLOAD_REFUSED, { ...logContext, ...failure });
    return failure;
  };

  try {
    const [unrecordedUrl] =
      await queries.contentAssets.listUnrecordedContentAssetUrls([blob.url]);
    if (!unrecordedUrl) return await refuse(notOursFailure);
    storedFiles.add(blob.url);

    const stored = await storeMediaUpload(blob, allowance, token);
    if (!stored.ok) return await refuse(stored.error);
    if (stored.data.url !== blob.url) await storedFiles.discard(blob.url);
    storedFiles.add(stored.data.url);

    const saved = await saveMediaUpload(
      allowance,
      {
        ...stored.data,
        originalFilename:
          toMediaFilename(input.data.filename) ||
          toMediaFilename(blob.pathname),
        createdBy: allowance.userId,
      },
      logContext,
    );
    if (!saved.ok) {
      const { failure, isStoredFileTaken } = saved.error;
      return await refuse(
        failure,
        isStoredFileTaken ? stored.data.url : undefined,
      );
    }
    const { asset, replacedUrl } = saved.data;
    await storedFiles.deleteAll(asset.url);
    await retireReplacedMediaFile(allowance.tenantId, saved.data, logContext);
    logger.info(
      replacedUrl ? MEDIA_LOG.FILE_REPLACED : MEDIA_LOG.UPLOAD_RECORDED,
      { ...logContext, assetId: asset.id },
    );

    return { outcome: ACTION_OUTCOME.SUCCESS, asset };
  } catch (error) {
    logger.error(MEDIA_LOG.UPLOAD_FAILED, {
      ...logContext,
      ...toLoggableError(error),
    });
    await storedFiles.deleteAll();
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
