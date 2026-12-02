import type { TMaybeUndefined } from '@shinefold/config';
import { BYTES_PER_KB } from '@shinefold/config/constants';

// Gmail, Outlook and Yahoo render no SVG and WebP patchily, so only inbox-safe rasters are accepted.
export const ACCEPTED_EMAIL_LOGO_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/gif',
] as const;
type TAcceptedEmailLogoMimeType =
  (typeof ACCEPTED_EMAIL_LOGO_MIME_TYPES)[number];

// Recipients download the logo on every open, and Gmail clips a message past a total size.
export const MAX_EMAIL_LOGO_BYTES = 100 * BYTES_PER_KB;

// Inboxes show the logo at 120–200px; 400px covers 2x-retina rendering.
export const EMAIL_LOGO_MAX_DIMENSION_PX = 400;

export const maxEmailLogoKbLabel = (): string => {
  return `${Math.round(MAX_EMAIL_LOGO_BYTES / BYTES_PER_KB)} KB`;
};

export type TEmailLogoQuickCheckError =
  { key: 'unsupportedType' } | { key: 'tooLarge'; limit: string };

// A convenience only: `validateEmailLogoUpload` on the server is the gate.
export const quickClientEmailLogoCheck = (
  file: File,
): TMaybeUndefined<TEmailLogoQuickCheckError> => {
  if (
    !ACCEPTED_EMAIL_LOGO_MIME_TYPES.includes(
      file.type as TAcceptedEmailLogoMimeType,
    )
  ) {
    return { key: 'unsupportedType' };
  }

  if (file.size > MAX_EMAIL_LOGO_BYTES) {
    return { key: 'tooLarge', limit: maxEmailLogoKbLabel() };
  }

  return undefined;
};
