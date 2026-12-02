import 'server-only';

import { MEDIA_MAX_DIMENSION_PX } from '@platform/constants/media';
import {
  DETECTED_IMAGE_TYPE,
  UPLOAD_REFUSAL,
} from '@platform/constants/upload';
import {
  refuseMediaUploadSize,
  type TMediaUploadAllowance,
} from '@platform/server/content/media/media-upload-allowance';
import {
  toAcceptedImageFormat,
  type TImageFormat,
} from '@platform/server/uploads/image-format';
import { readImageUpload } from '@platform/server/uploads/read-image-upload';
import { sanitizeSvgMarkup } from '@platform/server/uploads/sanitize-svg-markup';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { formatMegabytes } from '@platform/utils/format-megabytes/format-megabytes';
import { ACTION_OUTCOME, isOutcomeRefused } from '@shinefold/config';
import type { TMaybeNull } from '@shinefold/config/types';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { imageSize } from 'image-size';
import { values } from 'remeda';

import { buildMediaBlurPlaceholder } from './media-blur-placeholder';

type TImageDimensions = { width: number; height: number };

export type TInspectedMediaFile = TImageFormat &
  TImageDimensions & {
    bytes: Buffer;
    blurPlaceholder: TMaybeNull<string>;
  };

const MEDIA_IMAGE_TYPES = values(DETECTED_IMAGE_TYPE);

const refused = (
  reason:
    | typeof UPLOAD_REFUSAL.UNREADABLE_IMAGE
    | typeof UPLOAD_REFUSAL.MEDIA_TYPE_UNSUPPORTED,
) => errorResult<TUploadFailure>({ outcome: ACTION_OUTCOME.REFUSED, reason });

const isUnreadableRefusal = (failure: TUploadFailure): boolean =>
  isOutcomeRefused(failure) &&
  failure.reason === UPLOAD_REFUSAL.UNREADABLE_IMAGE;

const sanitizeSvg = async (buffer: Buffer): Promise<TMaybeNull<Buffer>> => {
  const clean = await sanitizeSvgMarkup(buffer.toString('utf-8'));
  return clean ? Buffer.from(clean, 'utf-8') : null;
};

const measureSvg = (bytes: Buffer): TMaybeNull<TImageDimensions> => {
  try {
    const { width, height } = imageSize(bytes);
    return { width, height };
  } catch {
    return null;
  }
};

const isWithinDimensionBounds = (width: number, height: number): boolean =>
  Math.max(width, height) <= MEDIA_MAX_DIMENSION_PX;

export const inspectMediaFile = async (
  file: Blob,
  allowance: TMediaUploadAllowance,
): Promise<TResult<TInspectedMediaFile, TUploadFailure>> => {
  const { uploadLimitBytes } = allowance;
  const read = await readImageUpload(
    file,
    uploadLimitBytes,
    formatMegabytes(uploadLimitBytes),
  );
  if (!read.ok) {
    return isUnreadableRefusal(read.error)
      ? refused(UPLOAD_REFUSAL.MEDIA_TYPE_UNSUPPORTED)
      : read;
  }
  const { buffer, type, width, height } = read.data;

  const format = toAcceptedImageFormat(type, MEDIA_IMAGE_TYPES);
  if (!format) return refused(UPLOAD_REFUSAL.MEDIA_TYPE_UNSUPPORTED);
  const isSvg = format.extension === DETECTED_IMAGE_TYPE.SVG;

  const bytes = isSvg ? await sanitizeSvg(buffer) : buffer;
  if (!bytes) return refused(UPLOAD_REFUSAL.UNREADABLE_IMAGE);
  const size = isSvg ? measureSvg(bytes) : { width, height };
  if (!size || size.width < 1 || size.height < 1) {
    return refused(UPLOAD_REFUSAL.UNREADABLE_IMAGE);
  }
  if (!isWithinDimensionBounds(size.width, size.height)) {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.IMAGE_TOO_LARGE,
      values: { size: MEDIA_MAX_DIMENSION_PX },
    });
  }

  const sizeRefusal = refuseMediaUploadSize(bytes.byteLength, allowance);
  if (sizeRefusal) return errorResult(sizeRefusal);

  const blurPlaceholder = isSvg ? null : await buildMediaBlurPlaceholder(bytes);
  return okResult({ ...format, bytes, ...size, blurPlaceholder });
};
