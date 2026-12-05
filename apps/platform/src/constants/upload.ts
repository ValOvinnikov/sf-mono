import { MEDIA_TYPE } from '@shinefold/config/constants';
import type { TValueOf } from '@shinefold/config/utils';

export const UPLOAD_REFUSAL = {
  UPLOADS_NOT_CONFIGURED: 'UPLOADS_NOT_CONFIGURED',
  FILE_MISSING: 'FILE_MISSING',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  UNREADABLE_IMAGE: 'UNREADABLE_IMAGE',
  UNRECOGNIZED_TARGET: 'UNRECOGNIZED_TARGET',
  BRAND_IMAGE_TYPE_UNSUPPORTED: 'BRAND_IMAGE_TYPE_UNSUPPORTED',
  IMAGE_TOO_SMALL: 'IMAGE_TOO_SMALL',
  IMAGE_TOO_LARGE: 'IMAGE_TOO_LARGE',
  FAVICON_NOT_SQUARE: 'FAVICON_NOT_SQUARE',
  SVG_FAVICON_NOT_SQUARE: 'SVG_FAVICON_NOT_SQUARE',
  EMAIL_LOGO_SVG: 'EMAIL_LOGO_SVG',
  EMAIL_LOGO_WEBP: 'EMAIL_LOGO_WEBP',
  EMAIL_LOGO_TYPE_UNSUPPORTED: 'EMAIL_LOGO_TYPE_UNSUPPORTED',
  MEDIA_TYPE_UNSUPPORTED: 'MEDIA_TYPE_UNSUPPORTED',
  STORAGE_FULL: 'STORAGE_FULL',
  NOT_ENOUGH_STORAGE: 'NOT_ENOUGH_STORAGE',
  UPLOAD_NOT_OURS: 'UPLOAD_NOT_OURS',
} as const;

export type TUploadRefusal = TValueOf<typeof UPLOAD_REFUSAL>;

export const STORAGE_REFUSALS: readonly TUploadRefusal[] = [
  UPLOAD_REFUSAL.STORAGE_FULL,
  UPLOAD_REFUSAL.NOT_ENOUGH_STORAGE,
];

export const UPLOAD_OPERATION = {
  UPLOAD: 'UPLOAD',
  CLEAR: 'CLEAR',
} as const;

export type TUploadOperation = TValueOf<typeof UPLOAD_OPERATION>;

export const IMAGE_CONTENT_TYPE = {
  PNG: 'image/png',
  JPEG: 'image/jpeg',
  WEBP: 'image/webp',
  AVIF: 'image/avif',
  GIF: 'image/gif',
  SVG: MEDIA_TYPE.SVG,
} as const;

export type TImageContentType = TValueOf<typeof IMAGE_CONTENT_TYPE>;

export const DETECTED_IMAGE_TYPE = {
  PNG: 'png',
  JPG: 'jpg',
  WEBP: 'webp',
  AVIF: 'avif',
  GIF: 'gif',
  SVG: 'svg',
} as const;

export type TDetectedImageType = TValueOf<typeof DETECTED_IMAGE_TYPE>;
