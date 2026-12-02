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
  EMAIL_LOGO_MAX_DIMENSION_PX,
  MAX_EMAIL_LOGO_BYTES,
  maxEmailLogoKbLabel,
} from '@platform/utils/email-logo-limits/email-logo-limits';
import { ACTION_OUTCOME } from '@shinefold/config';
import { errorResult, okResult } from '@shinefold/utils';

const EMAIL_LOGO_IMAGE_TYPES = [
  DETECTED_IMAGE_TYPE.PNG,
  DETECTED_IMAGE_TYPE.JPG,
  DETECTED_IMAGE_TYPE.GIF,
];

/**
 * Email clients, not browsers, decide what survives here, so SVG and WebP
 * are rejected even though the site-logo validator accepts them: Gmail,
 * Outlook and Yahoo render SVG as nothing, and WebP support is patchy.
 */
export const validateEmailLogoUpload = async (
  file: File,
): Promise<TImageUploadValidationResult> => {
  const read = await readImageUpload(
    file,
    MAX_EMAIL_LOGO_BYTES,
    maxEmailLogoKbLabel(),
  );
  if (!read.ok) {
    return read;
  }
  const { buffer, type, width, height } = read.data;

  if (type === DETECTED_IMAGE_TYPE.SVG) {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.EMAIL_LOGO_SVG,
    });
  }
  if (type === DETECTED_IMAGE_TYPE.WEBP) {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.EMAIL_LOGO_WEBP,
    });
  }

  const format = toAcceptedImageFormat(type, EMAIL_LOGO_IMAGE_TYPES);
  if (!format) {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.EMAIL_LOGO_TYPE_UNSUPPORTED,
    });
  }

  if (
    width > EMAIL_LOGO_MAX_DIMENSION_PX ||
    height > EMAIL_LOGO_MAX_DIMENSION_PX
  ) {
    return errorResult({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.IMAGE_TOO_LARGE,
      values: { size: EMAIL_LOGO_MAX_DIMENSION_PX },
    });
  }

  return okResult({ buffer, ...format });
};
