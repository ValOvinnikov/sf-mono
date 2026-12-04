import { Text } from '@platform/components/shared/text';
import {
  FOCAL_POINT_PREVIEW,
  type TFocalPointPreview,
} from '@platform/constants/focal-point';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { focalPointPreviewVariants } from './focal-point-preview-variants';

const PREVIEW_HEIGHT_PX = 54;

const PREVIEW_RATIO = {
  [FOCAL_POINT_PREVIEW.WIDE]: 16 / 9,
  [FOCAL_POINT_PREVIEW.SQUARE]: 1,
  [FOCAL_POINT_PREVIEW.TALL]: 4 / 5,
} satisfies Record<TFocalPointPreview, number>;

export type TFocalPointPreviewProps = {
  kind: TFocalPointPreview;
  url: string;
  isSvg: boolean;
  position: string;
};

export const FocalPointPreview = ({
  kind,
  url,
  isSvg,
  position,
}: TFocalPointPreviewProps) => {
  const t = useTranslations('contentEditor.focalPoint.previews');
  const { root, box, image } = focalPointPreviewVariants();
  const ratio = PREVIEW_RATIO[kind];

  return (
    <div className={root()}>
      <span
        className={box()}
        style={{ height: PREVIEW_HEIGHT_PX, aspectRatio: ratio }}
      >
        <Image
          src={url}
          alt=""
          fill={true}
          sizes={`${Math.ceil(PREVIEW_HEIGHT_PX * ratio)}px`}
          className={image()}
          style={{ objectPosition: position }}
          unoptimized={isSvg}
        />
      </span>
      <Text variant="meta" as="span">
        {t(kind)}
      </Text>
    </div>
  );
};
