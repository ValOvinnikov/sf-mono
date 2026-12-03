import { Link } from '@platform/i18n/navigation';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import { toObjectPosition } from '@shinefold/utils/object-position';
import { isNull } from '@shinefold/utils/primitives';
import Image from 'next/image';

import { mediaImageTileVariants } from './media-image-tile-variants';

const TILE_IMAGE_SIZES = '132px';
const CENTRED_FOCUS = 0.5;

export type TMediaImageTileProps = {
  tile: TMediaTile;
  href: string;
  isSelected: boolean;
};

export const MediaImageTile = ({
  tile,
  href,
  isSelected,
}: TMediaImageTileProps) => {
  const { url, filename, isSvg, blurPlaceholder, focalX, focalY } = tile;
  const { root, frame, image, name } = mediaImageTileVariants({ isSelected });

  return (
    <Link
      href={href}
      scroll={false}
      aria-current={isSelected || undefined}
      className={root()}
    >
      <span className={frame()}>
        <Image
          src={url}
          alt=""
          fill={true}
          sizes={TILE_IMAGE_SIZES}
          className={image()}
          style={{
            objectPosition: toObjectPosition({
              x: focalX ?? CENTRED_FOCUS,
              y: focalY ?? CENTRED_FOCUS,
            }),
          }}
          placeholder={isNull(blurPlaceholder) ? 'empty' : 'blur'}
          blurDataURL={blurPlaceholder ?? undefined}
          unoptimized={isSvg}
        />
      </span>
      <span className={name()}>{filename}</span>
    </Link>
  );
};
