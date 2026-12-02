import 'server-only';

import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { formatMegabytes } from '@platform/utils/format-megabytes/format-megabytes';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { notFound } from 'next/navigation';

export type TMediaUploadAllowance = {
  tenantId: string;
  userId: string;
  uploadLimitBytes: number;
  storageLimitBytes: number;
  remainingBytes: number;
};

export const resolveMediaUploadAllowance = async (
  tenantId: string,
): Promise<TMediaUploadAllowance> => {
  const { tenant, membership } = await requireContentEditor(tenantId);
  if (tenant.isArchived) notFound();

  const { mediaUploadBytes, mediaStorageBytes } = tenant.entitlements;
  const usedBytes = await queries.contentAssets.sumContentAssetStorageBytes(
    tenant.id,
  );

  return {
    tenantId: tenant.id,
    userId: membership.userId,
    uploadLimitBytes: mediaUploadBytes,
    storageLimitBytes: mediaStorageBytes,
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
      values: { limit: formatMegabytes(uploadLimitBytes) },
    };
  }
  if (sizeBytes > remainingBytes) {
    return refusedOutcome(UPLOAD_REFUSAL.STORAGE_FULL);
  }
  return undefined;
};
