import {
  MediaTileFace,
  mediaTileVariants,
} from '@platform/components/features/content-editor/media/media-grid/components/media-tile-face';
import { Link } from '@platform/i18n/navigation';
import type { TMediaTile } from '@platform/server/content/media/media-library-shapes';

export type TMediaImageTileProps = {
  tile: TMediaTile;
  href: string;
  isSelected: boolean;
};

export const MediaImageTile = ({
  tile,
  href,
  isSelected,
}: TMediaImageTileProps) => (
  <Link
    href={href}
    scroll={false}
    aria-current={isSelected || undefined}
    className={mediaTileVariants({ isSelected })}
  >
    <MediaTileFace tile={tile} />
  </Link>
);
