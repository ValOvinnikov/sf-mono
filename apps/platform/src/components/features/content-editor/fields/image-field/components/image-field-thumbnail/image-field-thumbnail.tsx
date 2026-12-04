import { MediaImage } from '@platform/components/features/content-editor/media/media-image';
import { Icon } from '@platform/components/shared/icon';
import { ICON_SIZE } from '@platform/constants/icon';
import { IMAGE_FIELD_THUMBNAIL_TEST_ID } from '@platform/constants/media';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import { ICONS } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { TFocalPoint } from '@shinefold/db/queries/content-assets';
import { hasLength } from '@shinefold/utils/primitives';

import { imageFieldThumbnailVariants } from './image-field-thumbnail-variants';

const THUMBNAIL_SIZES = '72px';

export type TImageFieldThumbnailProps = {
  image: TMaybeUndefined<TMediaTile>;
  focalPoint: TMaybeUndefined<TFocalPoint>;
  alt: string;
};

export const ImageFieldThumbnail = ({
  image,
  focalPoint,
  alt,
}: TImageFieldThumbnailProps) => {
  const {
    frame,
    image: imageClass,
    placeholder,
  } = imageFieldThumbnailVariants({
    hasImage: Boolean(image),
  });

  const isNamedPlaceholder = !image && hasLength(alt);

  return (
    <span
      role={isNamedPlaceholder ? 'img' : undefined}
      aria-label={isNamedPlaceholder ? alt : undefined}
      className={frame()}
      data-testid={IMAGE_FIELD_THUMBNAIL_TEST_ID}
    >
      {image ? (
        <MediaImage
          image={image}
          alt={alt}
          sizes={THUMBNAIL_SIZES}
          focalPoint={focalPoint}
          className={imageClass()}
        />
      ) : (
        <Icon
          name={ICONS.IMAGE}
          size={ICON_SIZE.SM}
          className={placeholder()}
        />
      )}
    </span>
  );
};
