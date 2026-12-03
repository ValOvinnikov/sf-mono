import type { TValueOf } from '@shinefold/config/utils';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';

export const FOCAL_POINT_STEP = 0.01;

export const FOCAL_POINT_LARGE_STEP = 0.1;

export const FOCAL_POINT_MAX_PERCENT = 100;

export const FOCAL_POINT_CENTRE: TFocalPoint = { x: 0.5, y: 0.5 };

export const FOCAL_POINT_PREVIEW = {
  WIDE: 'WIDE',
  SQUARE: 'SQUARE',
  TALL: 'TALL',
} as const;

export type TFocalPointPreview = TValueOf<typeof FOCAL_POINT_PREVIEW>;

export const FOCAL_POINT_IMAGE_TEST_ID = 'focal-point-image';

export const FOCAL_POINT_PREVIEWS_TEST_ID = 'focal-point-previews';
