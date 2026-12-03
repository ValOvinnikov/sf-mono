import 'server-only';

import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

export type TMediaUploadAllowance = {
  tenantId: string;
  userId: string;
  uploadLimitBytes: number;
  storageLimitBytes: number;
  usedBytes: number;
  remainingBytes: number;
};

export const loadMediaUploadAllowance = async (
  { id, entitlements }: Pick<TPlatformTenant, 'id' | 'entitlements'>,
  userId: string,
): Promise<TMediaUploadAllowance> => {
  const { mediaUploadBytes, mediaStorageBytes } = entitlements;
  const usedBytes = await queries.contentAssets.sumContentAssetStorageBytes(id);

  return {
    tenantId: id,
    userId,
    uploadLimitBytes: mediaUploadBytes,
    storageLimitBytes: mediaStorageBytes,
    usedBytes,
    remainingBytes: Math.max(0, mediaStorageBytes - usedBytes),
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
    return refusedOutcome(UPLOAD_REFUSAL.STORAGE_FULL);
  }
  return undefined;
};
