import { FOCAL_POINT_CENTRE } from '@platform/constants/focal-point';
import { IMAGE_FIELD_THUMBNAIL_TEST_ID } from '@platform/constants/media';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';
import { toObjectPosition } from '@shinefold/utils/object-position';
import { isNull } from '@shinefold/utils/primitives';
import Image from 'next/image';

import { imageFieldThumbnailVariants } from './image-field-thumbnail-variants';

const THUMBNAIL_SIZES = '72px';

export type TImageFieldThumbnailProps = {
  image: TMaybeUndefined<TMediaTile>;
  focalPoint: TMaybeUndefined<TFocalPoint>;
  alt: string;
};

export const ImageFieldThumbnail = ({
  image,
  focalPoint = FOCAL_POINT_CENTRE,
  alt,
}: TImageFieldThumbnailProps) => {
  const { frame, image: imageClass } = imageFieldThumbnailVariants({
    hasImage: Boolean(image),
  });

  return (
    <span className={frame()} data-testid={IMAGE_FIELD_THUMBNAIL_TEST_ID}>
      {image && (
        <Image
          src={image.url}
          alt={alt}
          fill={true}
          sizes={THUMBNAIL_SIZES}
          className={imageClass()}
          style={{ objectPosition: toObjectPosition(focalPoint) }}
          placeholder={isNull(image.blurPlaceholder) ? 'empty' : 'blur'}
          blurDataURL={image.blurPlaceholder ?? undefined}
          unoptimized={image.isSvg}
        />
      )}
    </span>
  );
};
