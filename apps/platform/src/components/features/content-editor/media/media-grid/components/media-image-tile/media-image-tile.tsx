import {
  MediaTileFace,
  mediaTileVariants,
} from '@platform/components/features/content-editor/media/media-grid/components/media-tile-face';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { Link } from '@platform/i18n/navigation';
import type { TMediaGridTile } from '@platform/server/content/media/media-library-shapes';
import { useTranslations } from 'next-intl';

import { mediaImageTileVariants } from './media-image-tile-variants';

export type TMediaImageTileProps = {
  tile: TMediaGridTile;
  href: string;
  isSelected: boolean;
};

export const MediaImageTile = ({
  tile,
  href,
  isSelected,
}: TMediaImageTileProps) => {
  const t = useTranslations('contentEditor.media');
  const { root, badge } = mediaImageTileVariants();

  return (
    <Link
      href={href}
      scroll={false}
      aria-current={isSelected || undefined}
      className={mediaTileVariants({ isSelected, class: root() })}
    >
      <MediaTileFace tile={tile} />
      {!tile.isUsed && (
        <StatusBadge
          tone={BADGE_TONE.NEUTRAL}
          hasDot={false}
          className={badge()}
        >
          {t('notUsed')}
        </StatusBadge>
      )}
    </Link>
  );
};
