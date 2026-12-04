import { FOCAL_POINT_CENTRE } from '@platform/constants/focal-point';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import { mediaFocalPoint } from '@platform/utils/media-focal-point/media-focal-point';
import type { IWithClassName } from '@shinefold/config/types';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';
import { toObjectPosition } from '@shinefold/utils/object-position';
import { isNull } from '@shinefold/utils/primitives';
import Image from 'next/image';

export type TMediaImageProps = IWithClassName & {
  image: TMediaTile;
  alt: string;
  sizes: string;
  focalPoint?: TFocalPoint;
};

export const MediaImage = ({
  image,
  alt,
  sizes,
  focalPoint,
  className,
}: TMediaImageProps) => {
  const { url, isSvg, blurPlaceholder } = image;
  const position = focalPoint ?? mediaFocalPoint(image) ?? FOCAL_POINT_CENTRE;

  return (
    <Image
      src={url}
      alt={alt}
      fill={true}
      sizes={sizes}
      className={className}
      style={{ objectPosition: toObjectPosition(position) }}
      placeholder={isNull(blurPlaceholder) ? 'empty' : 'blur'}
      blurDataURL={blurPlaceholder ?? undefined}
      unoptimized={isSvg}
    />
  );
};
