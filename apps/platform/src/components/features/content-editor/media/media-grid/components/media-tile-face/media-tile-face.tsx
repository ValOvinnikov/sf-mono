import { MediaImage } from '@platform/components/features/content-editor/media/media-image';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';

import { mediaTileFaceVariants } from './media-tile-face-variants';

const TILE_IMAGE_SIZES = '132px';

export type TMediaTileFaceProps = {
  tile: TMediaTile;
};

export const MediaTileFace = ({ tile }: TMediaTileFaceProps) => {
  const { frame, image, name } = mediaTileFaceVariants();

  return (
    <>
      <span className={frame()}>
        <MediaImage
          image={tile}
          alt=""
          sizes={TILE_IMAGE_SIZES}
          className={image()}
        />
      </span>
      <span className={name()}>{tile.filename}</span>
    </>
  );
};
