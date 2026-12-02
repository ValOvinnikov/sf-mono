import { IMAGE_CONTENT_TYPE } from '@platform/constants/upload';
import { formatMegabytes } from '@platform/utils/format-megabytes/format-megabytes';
import type { TMaybeUndefined } from '@shinefold/config';
import { BYTES_PER_MB } from '@shinefold/config/constants';
import { z } from 'zod';

export const brandAssetKindSchema = z.enum(['logo', 'logoDark', 'favicon']);
export type TBrandAssetKind = z.infer<typeof brandAssetKindSchema>;

export const ACCEPTED_IMAGE_MIME_TYPES = [
  IMAGE_CONTENT_TYPE.PNG,
  IMAGE_CONTENT_TYPE.JPEG,
  IMAGE_CONTENT_TYPE.WEBP,
  IMAGE_CONTENT_TYPE.SVG,
] as const;
type TAcceptedImageMimeType = (typeof ACCEPTED_IMAGE_MIME_TYPES)[number];

const LOGO_MAX_UPLOAD_BYTES = 4 * BYTES_PER_MB;
const LOGO_DIMENSION_BOUNDS_PX = { min: 32, max: 4000 };

// Blob serves the favicon byte-for-byte with no resize step, so its cap is far tighter than a logo's.
export const MAX_UPLOAD_BYTES: Record<TBrandAssetKind, number> = {
  logo: LOGO_MAX_UPLOAD_BYTES,
  logoDark: LOGO_MAX_UPLOAD_BYTES,
  favicon: 1 * BYTES_PER_MB,
};

// A browser tab renders the favicon at 16–32px, so its bounds are a real constraint.
export const DIMENSION_BOUNDS_PX: Record<
  TBrandAssetKind,
  { min: number; max: number }
> = {
  logo: LOGO_DIMENSION_BOUNDS_PX,
  logoDark: LOGO_DIMENSION_BOUNDS_PX,
  favicon: { min: 16, max: 512 },
};

export const maxUploadMbLabel = (kind: TBrandAssetKind): string =>
  formatMegabytes(MAX_UPLOAD_BYTES[kind]);

export type TBrandAssetQuickCheckError =
  { key: 'unsupportedType' } | { key: 'tooLarge'; limit: string };

// A convenience only: `validateBrandAssetUpload` on the server is the gate.
export const quickClientImageCheck = (
  file: File,
  kind: TBrandAssetKind,
): TMaybeUndefined<TBrandAssetQuickCheckError> => {
  if (
    !ACCEPTED_IMAGE_MIME_TYPES.includes(file.type as TAcceptedImageMimeType)
  ) {
    return { key: 'unsupportedType' };
  }

  if (file.size > MAX_UPLOAD_BYTES[kind]) {
    return { key: 'tooLarge', limit: maxUploadMbLabel(kind) };
  }

  return undefined;
};
