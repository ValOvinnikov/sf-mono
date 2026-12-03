import 'server-only';

import { SITE_CONFIG_LOG } from '@platform/constants/site-config';
import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import type { TImageFormat } from '@platform/server/uploads/image-format';
import type { TImageUploadValidationResult } from '@platform/server/uploads/read-image-upload';
import { readSanitizedSvg } from '@platform/server/uploads/read-sanitized-svg';
import {
  brandAssetKindSchema,
  type TBrandAssetKind,
} from '@platform/utils/brand-asset-limits/brand-asset-limits';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { ACTION_OUTCOME } from '@shinefold/config';
import { errorResult, okResult } from '@shinefold/utils';
import { toOutcome } from '@shinefold/utils/to-outcome';

export const validateBrandSvg = async (
  buffer: Buffer,
  kind: TBrandAssetKind,
  format: TImageFormat,
): Promise<TImageUploadValidationResult> => {
  let svg;
  try {
    svg = await readSanitizedSvg(buffer);
  } catch (error) {
    logger.error(SITE_CONFIG_LOG.SVG_SANITIZE_FAILED, {
      kind,
      ...toLoggableError(error),
    });
    return errorResult(toOutcome(ACTION_OUTCOME.SERVER_ERROR));
  }
  if (!svg) return errorResult(refusedOutcome(UPLOAD_REFUSAL.UNREADABLE_IMAGE));

  if (kind === brandAssetKindSchema.enum.favicon) {
    if (!svg.dimensions) {
      return errorResult(refusedOutcome(UPLOAD_REFUSAL.UNREADABLE_IMAGE));
    }
    const { width, height } = svg.dimensions;
    if (width !== height) {
      return errorResult({
        ...refusedOutcome(UPLOAD_REFUSAL.SVG_FAVICON_NOT_SQUARE),
        values: { width, height },
      });
    }
  }

  return okResult({ buffer: svg.bytes, ...format });
};
