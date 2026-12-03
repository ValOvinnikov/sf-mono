import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';
import { toObjectPosition } from '@shinefold/utils/object-position';
import { isNull } from '@shinefold/utils/primitives';
import Image from 'next/image';

import { mediaTileFaceVariants } from './media-tile-face-variants';

const TILE_IMAGE_SIZES = '132px';
const CENTRED_FOCUS = 0.5;

export type TMediaTileFaceProps = {
  tile: TMediaTile;
};

export const MediaTileFace = ({ tile }: TMediaTileFaceProps) => {
  const { url, filename, isSvg, blurPlaceholder, focalX, focalY } = tile;
  const { frame, image, name } = mediaTileFaceVariants();

  return (
    <>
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
    </>
  );
};
