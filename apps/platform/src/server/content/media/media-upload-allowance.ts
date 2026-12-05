import 'server-only';

import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { storageRefusal } from '@platform/utils/storage-refusal/storage-refusal';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { isStoredAssetFileUrl } from '@shinefold/db/queries/content-assets/stored-asset-file';
import type { TContentAssetRow } from '@shinefold/db/schema/content-assets';

export type TReplacedMediaAsset = Pick<
  TContentAssetRow,
  'id' | 'url' | 'sizeBytes'
>;

export type TMediaUploadAllowance = {
  tenantId: string;
  userId: string;
  uploadLimitBytes: number;
  storageLimitBytes: number;
  usedBytes: number;
  remainingBytes: number;
  replacedAsset?: TReplacedMediaAsset;
};

const freedBytes = (replacedAsset?: TReplacedMediaAsset): number =>
  replacedAsset && isStoredAssetFileUrl(replacedAsset.url)
    ? replacedAsset.sizeBytes
    : 0;

export const loadMediaUploadAllowance = async (
  { id, entitlements }: Pick<TPlatformTenant, 'id' | 'entitlements'>,
  userId: string,
  replacedAsset?: TReplacedMediaAsset,
): Promise<TMediaUploadAllowance> => {
  const { mediaUploadBytes, mediaStorageBytes } = entitlements;
  const usedBytes =
    (await queries.contentAssets.sumContentAssetStorageBytes(id)) -
    freedBytes(replacedAsset);

  return {
    tenantId: id,
    userId,
    uploadLimitBytes: mediaUploadBytes,
    storageLimitBytes: mediaStorageBytes,
    usedBytes,
    remainingBytes: Math.max(0, mediaStorageBytes - usedBytes),
    replacedAsset,
  };
};

export const refuseMediaUploadSize = (
  sizeBytes: number,
  { uploadLimitBytes, remainingBytes }: TMediaUploadAllowance,
): TMaybeUndefined<TUploadFailure> => {
  if (sizeBytes > uploadLimitBytes) {
    return {
      ...refusedOutcome(UPLOAD_REFUSAL.FILE_TOO_LARGE),
      values: { limit: formatByteSize(uploadLimitBytes) },
    };
  }
  if (sizeBytes > remainingBytes) {
    const { reason, values } = storageRefusal(remainingBytes);
    return refusedOutcome(reason, values);
  }
  return undefined;
};
