import type { TMediaImageDimensions } from '@platform/server/content/media/media-library-shapes';
import type { TMaybeUndefined } from '@shinefold/config/types';
import Image from 'next/image';

import { mediaPanelImageVariants } from './media-panel-image-variants';

const PANEL_IMAGE_SIZES = '(min-width: 1024px) 380px, 100vw';

export type TMediaPanelImageProps = {
  url: string;
  dimensions: TMaybeUndefined<TMediaImageDimensions>;
  isSvg: boolean;
};

export const MediaPanelImage = ({
  url,
  dimensions,
  isSvg,
}: TMediaPanelImageProps) => {
  const { frame, image } = mediaPanelImageVariants({
    hasDimensions: Boolean(dimensions),
  });

  return (
    <span className={frame()}>
      <Image
        src={url}
        alt=""
        {...(dimensions ?? { fill: true })}
        sizes={PANEL_IMAGE_SIZES}
        className={image()}
        unoptimized={isSvg}
      />
    </span>
  );
};
