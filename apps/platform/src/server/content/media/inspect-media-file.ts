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
import {
  readSanitizedSvg,
  type TImageDimensions,
} from '@platform/server/uploads/read-sanitized-svg';
import type { TUploadFailure } from '@platform/server/uploads/upload-error';
import { formatMegabytes } from '@platform/utils/format-megabytes/format-megabytes';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { isOutcomeRefused } from '@shinefold/config';
import type { TMaybeNull } from '@shinefold/config/types';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { values } from 'remeda';

import { buildMediaBlurPlaceholder } from './media-blur-placeholder';

export type TInspectedMediaFile = TImageFormat &
  TImageDimensions & {
    bytes: Buffer;
    blurPlaceholder: TMaybeNull<string>;
  };

type TMediaImage = { bytes: Buffer; dimensions: TMaybeNull<TImageDimensions> };

const MEDIA_IMAGE_TYPES = values(DETECTED_IMAGE_TYPE);

const isUnreadableRefusal = (failure: TUploadFailure): boolean =>
  isOutcomeRefused(failure) &&
  failure.reason === UPLOAD_REFUSAL.UNREADABLE_IMAGE;

const isWithinDimensionBounds = ({ width, height }: TImageDimensions) =>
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
      ? errorResult(refusedOutcome(UPLOAD_REFUSAL.MEDIA_TYPE_UNSUPPORTED))
      : read;
  }
  const { buffer, type, width, height } = read.data;

  const format = toAcceptedImageFormat(type, MEDIA_IMAGE_TYPES);
  if (!format) {
    return errorResult(refusedOutcome(UPLOAD_REFUSAL.MEDIA_TYPE_UNSUPPORTED));
  }
  const isSvg = format.extension === DETECTED_IMAGE_TYPE.SVG;

  const image: TMaybeNull<TMediaImage> = isSvg
    ? await readSanitizedSvg(buffer)
    : { bytes: buffer, dimensions: { width, height } };
  if (!image?.dimensions) {
    return errorResult(refusedOutcome(UPLOAD_REFUSAL.UNREADABLE_IMAGE));
  }
  const { bytes, dimensions } = image;
  if (Math.min(dimensions.width, dimensions.height) < 1) {
    return errorResult(refusedOutcome(UPLOAD_REFUSAL.UNREADABLE_IMAGE));
  }
  if (!isWithinDimensionBounds(dimensions)) {
    return errorResult({
      ...refusedOutcome(UPLOAD_REFUSAL.IMAGE_TOO_LARGE),
      values: { size: MEDIA_MAX_DIMENSION_PX },
    });
  }

  const sizeRefusal = refuseMediaUploadSize(bytes.byteLength, allowance);
  if (sizeRefusal) return errorResult(sizeRefusal);

  const blurPlaceholder = isSvg ? null : await buildMediaBlurPlaceholder(bytes);
  return okResult({ ...format, bytes, ...dimensions, blurPlaceholder });
};
