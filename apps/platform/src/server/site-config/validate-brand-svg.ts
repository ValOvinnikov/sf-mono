import 'server-only';

import { SITE_CONFIG_LOG } from '@platform/constants/site-config';
import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import type { TImageFormat } from '@platform/server/uploads/image-format';
import type { TImageUploadValidationResult } from '@platform/server/uploads/read-image-upload';
import { sanitizeSvgMarkup } from '@platform/server/uploads/sanitize-svg-markup';
import {
  brandAssetKindSchema,
  type TBrandAssetKind,
} from '@platform/utils/brand-asset-limits/brand-asset-limits';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { errorResult, okResult } from '@shinefold/utils';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { imageSize } from 'image-size';

// `image-size` reads an SVG's size from its root `width`/`height` or `viewBox`, which is what a browser tab renders the favicon at.
export const validateBrandSvg = async (
  buffer: Buffer,
  kind: TBrandAssetKind,
  format: TImageFormat,
): Promise<TImageUploadValidationResult> => {
  let sanitized;
  try {
    sanitized = await sanitizeSvgMarkup(buffer.toString('utf-8'));
  } catch (error) {
    logger.error(SITE_CONFIG_LOG.SVG_SANITIZE_FAILED, {
      kind,
      ...toLoggableError(error),
    });
    return errorResult(toOutcome(ACTION_OUTCOME.SERVER_ERROR));
  }
  if (!sanitized) {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.UNREADABLE_IMAGE,
    });
  }
  const sanitizedBuffer = Buffer.from(sanitized, 'utf-8');

  if (kind === brandAssetKindSchema.enum.favicon) {
    let dimensions;
    try {
      dimensions = imageSize(sanitizedBuffer);
    } catch {
      return errorResult({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: UPLOAD_REFUSAL.UNREADABLE_IMAGE,
      });
    }
    const { width, height } = dimensions;
    if (width !== height) {
      return errorResult({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: UPLOAD_REFUSAL.SVG_FAVICON_NOT_SQUARE,
        values: { width, height },
      });
    }
  }

  return okResult({ buffer: sanitizedBuffer, ...format });
};
