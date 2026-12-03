'use server';

import { MEDIA_LOG } from '@platform/constants/media';
import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import { deleteBlobBestEffort } from '@platform/server/blob/delete-blob-best-effort';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { env } from '@platform/utils/env/env';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { toMediaFilename } from '@platform/utils/media-blob-path/media-blob-path';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME, ERROR_CODE } from '@shinefold/config';
import { queries } from '@shinefold/db';
import type { TContentAssetRow } from '@shinefold/db/schema/content-assets';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

import { findOwnedMediaBlob } from './find-owned-media-blob';
import { resolveMediaUploadAllowance } from './resolve-media-upload-allowance';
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

export const recordMediaUploadAction = async (
  tenantId: string,
  url: string,
  filename: string,
): Promise<TRecordMediaUploadResult> => {
  const allowance = await resolveMediaUploadAllowance(tenantId);
  const token = env.BLOB_READ_WRITE_TOKEN;
  if (!token) return refusedOutcome(UPLOAD_REFUSAL.UPLOADS_NOT_CONFIGURED);

  const input = recordMediaUploadInputSchema.safeParse({ url, filename });
  if (!input.success) return refusedOutcome(UPLOAD_REFUSAL.UPLOAD_NOT_OURS);

  const logContext = { tenantId: allowance.tenantId, url: input.data.url };
  const blob = await findOwnedMediaBlob(
    allowance.tenantId,
    input.data.url,
    token,
  );
  const notOursFailure = refusedOutcome(UPLOAD_REFUSAL.UPLOAD_NOT_OURS);
  if (!blob) {
    logger.warn(MEDIA_LOG.UPLOAD_REFUSED, { ...logContext, ...notOursFailure });
    return notOursFailure;
  }
  const storedUrls = new Set<string>();
  const deleteStored = (keptUrl?: string) =>
    Promise.all(
      [...storedUrls]
        .filter((storedUrl) => storedUrl !== keptUrl)
        .map((storedUrl) =>
          deleteBlobBestEffort(
            storedUrl,
            MEDIA_LOG.UPLOAD_DELETE_FAILED,
            logContext,
          ),
        ),
    );
  const refuse = async (failure: TUploadFailure, keptUrl?: string) => {
    await deleteStored(keptUrl);
    logger.warn(MEDIA_LOG.UPLOAD_REFUSED, { ...logContext, ...failure });
    return failure;
  };

  try {
    const [unrecordedUrl] =
      await queries.contentAssets.listUnrecordedContentAssetUrls([blob.url]);
    if (!unrecordedUrl) return await refuse(notOursFailure);
    storedUrls.add(blob.url);

    const stored = await storeMediaUpload(blob, allowance, token);
    if (!stored.ok) return await refuse(stored.error);
    if (stored.data.url !== blob.url) {
      storedUrls.delete(blob.url);
      await deleteBlobBestEffort(
        blob.url,
        MEDIA_LOG.UPLOAD_DELETE_FAILED,
        logContext,
      );
    }
    storedUrls.add(stored.data.url);

    const recorded = await queries.contentAssets.recordContentAsset(
      allowance.tenantId,
      {
        ...stored.data,
        originalFilename:
          toMediaFilename(input.data.filename) ||
          toMediaFilename(blob.pathname),
        createdBy: allowance.userId,
      },
      allowance.storageLimitBytes,
    );
    if (!recorded.ok) {
      return recorded.error === ERROR_CODE.DB_URL_ALREADY_RECORDED
        ? await refuse(notOursFailure, stored.data.url)
        : await refuse(refusedOutcome(UPLOAD_REFUSAL.STORAGE_FULL));
    }
    const { data: asset } = recorded;
    await deleteStored(asset.url);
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
    await deleteStored();
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
