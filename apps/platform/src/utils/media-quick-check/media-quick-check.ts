import { ACCEPTED_MEDIA_TYPES } from '@platform/constants/media';
import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { storageRefusal } from '@platform/utils/storage-refusal/storage-refusal';
import type { TUploadRefusalState } from '@platform/utils/use-upload-error-text/use-upload-error-text';
import type { TMaybeUndefined } from '@shinefold/config/types';

type TMediaQuickCheckLimits = {
  uploadLimitBytes: number;
  remainingBytes: number;
};

const isAcceptedMediaType = (type: string): boolean =>
  ACCEPTED_MEDIA_TYPES.some((accepted) => accepted === type);

// A convenience only: the token route and `recordMediaUploadAction` are the gate.
export const quickCheckMediaFile = (
  { type, size }: File,
  { uploadLimitBytes, remainingBytes }: TMediaQuickCheckLimits,
): TMaybeUndefined<TUploadRefusalState> => {
  if (!isAcceptedMediaType(type)) {
    return { reason: UPLOAD_REFUSAL.MEDIA_TYPE_UNSUPPORTED };
  }
  if (size > uploadLimitBytes) {
    return {
      reason: UPLOAD_REFUSAL.FILE_TOO_LARGE,
      values: { limit: formatByteSize(uploadLimitBytes) },
    };
  }
  if (size > remainingBytes) {
    return storageRefusal(remainingBytes);
  }
  return undefined;
};
