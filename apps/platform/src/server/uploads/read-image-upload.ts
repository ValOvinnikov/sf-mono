import 'server-only';

import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import type { TImageFormat } from '@platform/server/uploads/image-format';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { imageSize } from 'image-size';

export type TImageUploadValidationResult = TResult<
  TImageFormat & { buffer: Buffer },
  TUploadFailure
>;

type TReadImageUploadResult = TResult<
  {
    buffer: Buffer;
    type: TMaybeUndefined<string>;
    width: number;
    height: number;
  },
  TUploadFailure
>;

// EXIF orientations 5 to 8 turn the image a quarter, so it displays with its stored width and height swapped.
const FIRST_QUARTER_TURN_ORIENTATION = 5;

// Reads the real bytes: a browser-reported `type` and `size` are attacker-controlled.
export const readImageUpload = async (
  file: Blob,
  maxBytes: number,
  maxSizeLabel: string,
): Promise<TReadImageUploadResult> => {
  if (file.size === 0) {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.FILE_MISSING,
    });
  }

  if (file.size > maxBytes) {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.FILE_TOO_LARGE,
      values: { limit: maxSizeLabel },
    });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const { type, width, height, orientation = 1 } = imageSize(buffer);
    const isQuarterTurned = orientation >= FIRST_QUARTER_TURN_ORIENTATION;
    return okResult({
      buffer,
      type,
      width: isQuarterTurned ? height : width,
      height: isQuarterTurned ? width : height,
    });
  } catch {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.UNREADABLE_IMAGE,
    });
  }
};
