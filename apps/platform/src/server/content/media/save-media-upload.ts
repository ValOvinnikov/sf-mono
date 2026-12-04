import 'server-only';

import { MEDIA_LOG } from '@platform/constants/media';
import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import { deleteBlobBestEffort } from '@platform/server/blob/delete-blob-best-effort';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ERROR_CODE, type TErrorCode } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TContentAssetUpload } from '@shinefold/db/queries/content-assets/record-content-asset';
import type { TReplacedFile } from '@shinefold/db/queries/content-assets/replace-content-asset-file';
import { isStoredAssetFileUrl } from '@shinefold/db/queries/content-assets/stored-asset-file';
import type { TContentAssetRow } from '@shinefold/db/schema/content-assets';
import type { TLogContext } from '@shinefold/insight';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { isUndefined } from '@shinefold/utils/primitives';
import { after } from 'next/server';
import { omit } from 'remeda';

import type { TMediaUploadAllowance } from './media-upload-allowance';
import { revalidateAssetUsers } from './revalidate-asset-users';

export type TSavedMediaUpload = {
  asset: Pick<TContentAssetRow, 'id' | 'url'>;
  replacedUrl: TMaybeUndefined<string>;
};

type TMediaSaveRefusal = {
  failure: TUploadFailure;
  isStoredFileTaken: boolean;
};

const toSaveRefusal = (error: TErrorCode): TMediaSaveRefusal => ({
  failure: refusedOutcome(
    error === ERROR_CODE.DB_STORAGE_LIMIT_EXCEEDED
      ? UPLOAD_REFUSAL.STORAGE_FULL
      : UPLOAD_REFUSAL.UPLOAD_NOT_OURS,
  ),
  isStoredFileTaken: error === ERROR_CODE.DB_URL_ALREADY_RECORDED,
});

// A throw may still have committed the take-back, so `undefined` means unknown and neither file is deleted.
const isTakenBackOverLimit = async (
  previous: TReplacedFile,
  newUrl: string,
  storageLimitBytes: number,
  logContext: TLogContext,
): Promise<TMaybeUndefined<boolean>> => {
  try {
    return await queries.contentAssets.takeBackReplacedFile(
      previous,
      newUrl,
      storageLimitBytes,
    );
  } catch (error) {
    logger.error(MEDIA_LOG.REPLACE_LIMIT_RECHECK_FAILED, {
      ...logContext,
      ...toLoggableError(error),
    });
    return undefined;
  }
};

const replaceMediaFile = async (
  { tenantId, storageLimitBytes }: TMediaUploadAllowance,
  assetId: string,
  upload: TContentAssetUpload,
  logContext: TLogContext,
): Promise<TResult<TSavedMediaUpload, TMediaSaveRefusal>> => {
  const file = omit(upload, ['createdBy']);
  const replaced = await queries.contentAssets.replaceContentAssetFile(
    tenantId,
    assetId,
    file,
    storageLimitBytes,
  );
  if (!replaced.ok) return errorResult(toSaveRefusal(replaced.error));
  const isTakenBack = await isTakenBackOverLimit(
    replaced.data,
    file.url,
    storageLimitBytes,
    logContext,
  );
  if (isTakenBack) {
    return errorResult(toSaveRefusal(ERROR_CODE.DB_STORAGE_LIMIT_EXCEEDED));
  }

  return okResult({
    asset: { id: assetId, url: file.url },
    replacedUrl: isUndefined(isTakenBack) ? undefined : replaced.data.url,
  });
};

export const saveMediaUpload = async (
  allowance: TMediaUploadAllowance,
  upload: TContentAssetUpload,
  logContext: TLogContext,
): Promise<TResult<TSavedMediaUpload, TMediaSaveRefusal>> => {
  const { tenantId, storageLimitBytes, replacedAsset } = allowance;
  if (replacedAsset) {
    return replaceMediaFile(allowance, replacedAsset.id, upload, logContext);
  }

  const recorded = await queries.contentAssets.recordContentAsset(
    tenantId,
    upload,
    storageLimitBytes,
  );
  if (!recorded.ok) return errorResult(toSaveRefusal(recorded.error));

  const { id, url } = recorded.data;
  return okResult({ asset: { id, url }, replacedUrl: undefined });
};

export const retireReplacedMediaFile = async (
  tenantId: string,
  { asset, replacedUrl }: TSavedMediaUpload,
  logContext: TLogContext,
): Promise<void> => {
  if (!replacedUrl) return;

  if (isStoredAssetFileUrl(replacedUrl)) {
    await deleteBlobBestEffort(replacedUrl, MEDIA_LOG.UPLOAD_DELETE_FAILED, {
      ...logContext,
      url: replacedUrl,
    });
  }
  after(() => revalidateAssetUsers(tenantId, asset.id));
};
