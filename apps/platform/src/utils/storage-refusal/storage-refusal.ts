import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import type { TUploadRefusalState } from '@platform/utils/use-upload-error-text/use-upload-error-text';

export const storageRefusal = (remainingBytes: number): TUploadRefusalState =>
  remainingBytes > 0
    ? {
        reason: UPLOAD_REFUSAL.NOT_ENOUGH_STORAGE,
        values: { left: formatByteSize(remainingBytes) },
      }
    : { reason: UPLOAD_REFUSAL.STORAGE_FULL };
