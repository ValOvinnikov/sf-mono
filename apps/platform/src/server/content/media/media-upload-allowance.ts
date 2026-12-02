import 'server-only';

import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { formatMegabytes } from '@platform/utils/format-megabytes/format-megabytes';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { notFound } from 'next/navigation';

export type TMediaUploadAllowance = {
  tenantId: string;
  userId: string;
  uploadLimitBytes: number;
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
    remainingBytes: Math.max(0, mediaStorageBytes - usedBytes),
  };
};

export const refuseMediaUploadSize = (
  sizeBytes: number,
  { uploadLimitBytes, remainingBytes }: TMediaUploadAllowance,
): TMaybeUndefined<TUploadFailure> => {
  if (sizeBytes > uploadLimitBytes) {
    return {
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.FILE_TOO_LARGE,
      values: { limit: formatMegabytes(uploadLimitBytes) },
    };
  }
  if (sizeBytes > remainingBytes) {
    return {
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.STORAGE_FULL,
    };
  }
  return undefined;
};
