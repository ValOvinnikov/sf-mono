import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';
import { isNull } from '@shinefold/utils/primitives';

export const mediaFocalPoint = ({
  focalX,
  focalY,
}: Pick<TMediaTile, 'focalX' | 'focalY'>): TMaybeUndefined<TFocalPoint> =>
  isNull(focalX) || isNull(focalY) ? undefined : { x: focalX, y: focalY };
