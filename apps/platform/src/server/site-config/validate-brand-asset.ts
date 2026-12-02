import 'server-only';

import {
  DETECTED_IMAGE_TYPE,
  UPLOAD_REFUSAL,
} from '@platform/constants/upload';
import { toAcceptedImageFormat } from '@platform/server/uploads/image-format';
import {
  readImageUpload,
  type TImageUploadValidationResult,
} from '@platform/server/uploads/read-image-upload';
import {
  brandAssetKindSchema,
  DIMENSION_BOUNDS_PX,
  MAX_UPLOAD_BYTES,
  maxUploadMbLabel,
  type TBrandAssetKind,
} from '@platform/utils/brand-asset-limits/brand-asset-limits';
import { ACTION_OUTCOME } from '@shinefold/config';
import { errorResult, okResult } from '@shinefold/utils';

import { validateBrandSvg } from './validate-brand-svg';

const BRAND_IMAGE_TYPES = [
  DETECTED_IMAGE_TYPE.PNG,
  DETECTED_IMAGE_TYPE.JPG,
  DETECTED_IMAGE_TYPE.WEBP,
  DETECTED_IMAGE_TYPE.SVG,
];

// Blob serves the file as uploaded, with no resize, so favicon squareness is enforced rather than advised.
export const validateBrandAssetUpload = async (
  file: File,
  kind: TBrandAssetKind,
): Promise<TImageUploadValidationResult> => {
  const read = await readImageUpload(
    file,
    MAX_UPLOAD_BYTES[kind],
    maxUploadMbLabel(kind),
  );
  if (!read.ok) {
    return read;
  }
  const { buffer, type, width, height } = read.data;

  const format = toAcceptedImageFormat(type, BRAND_IMAGE_TYPES);
  if (!format) {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.BRAND_IMAGE_TYPE_UNSUPPORTED,
    });
  }

  if (format.extension === DETECTED_IMAGE_TYPE.SVG) {
    return validateBrandSvg(buffer, kind, format);
  }

  const bounds = DIMENSION_BOUNDS_PX[kind];
  if (width < bounds.min || height < bounds.min) {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.IMAGE_TOO_SMALL,
      values: { size: bounds.min },
    });
  }
  if (width > bounds.max || height > bounds.max) {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.IMAGE_TOO_LARGE,
      values: { size: bounds.max },
    });
  }

  if (kind === brandAssetKindSchema.enum.favicon && width !== height) {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.FAVICON_NOT_SQUARE,
      values: { width, height },
    });
  }

  return okResult({ buffer, ...format });
};
